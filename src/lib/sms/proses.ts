import "server-only";
import { samarkanNomor } from "../audit";
import { buatUndangan } from "../auth/undangan";
import { db } from "../db";
import { formatSmsKejadian, formatSmsUji } from "./format";
import { kirimSms, normalisasiNomor } from "./gateway";
import { parseBalasan } from "./parse";

const dasarUrl = () => (process.env.PUBLIC_BASE_URL ?? "http://localhost:3000").replace(/\/$/, "");

/** SAAT-06: balasan YA/SUDAH. Hanya nomor terdaftar; lainnya diabaikan dan dicatat tanpa nomor penuh. */
export async function prosesBalasan(p: { sender: string; message: string; receivedAt?: string }) {
  const nomor = normalisasiNomor(p.sender);
  const kontak = await db.kontak.findFirst({ where: { nomor } });
  const catatTakDikenal = (ket: string) =>
    db.lini.create({ data: { jenis: "SMS_TIDAK_DIKENAL", keterangan: `${ket} dari ${samarkanNomor(nomor)}` } });
  if (!kontak) return catatTakDikenal("nomor tidak terdaftar");
  const b = parseBalasan(p.message);
  if (!b) return catatTakDikenal("isi tidak dikenali");

  let kejadian = b.kode ? await db.kejadian.findUnique({ where: { kode: b.kode } }) : null;
  if (!kejadian && !b.kode) {
    const terbaru = await db.lini.findMany({ where: { dusunKode: kontak.dusunKode, jenis: "SMS_TERKIRIM" }, orderBy: { waktu: "desc" }, take: 1 });
    if (terbaru[0]?.kejadianId) kejadian = await db.kejadian.findUnique({ where: { id: terbaru[0].kejadianId } });
  }
  if (!kejadian) return catatTakDikenal("kode kejadian tidak ketemu");

  // Balasan YA untuk pesan uji dalam 5 menit -> lulus uji (PRA-04)
  if (kejadian.status === "EXERCISE") {
    if (b.jenis === "DITERIMA" && Date.now() - kejadian.dibuatPada.getTime() <= 5 * 60_000) {
      await db.kontak.update({ where: { id: kontak.id }, data: { lulusUji: true } });
      await db.lini.create({ data: { kejadianId: kejadian.id, jenis: "UJI_LULUS", dusunKode: kontak.dusunKode } });
    }
    return;
  }
  if (kontak.peran !== "R4" && kontak.peran !== "R5") {
    await db.lini.create({ data: { kejadianId: kejadian.id, jenis: `BALAS_${b.jenis}_RELAWAN`, dusunKode: kontak.dusunKode } });
    return;
  }
  await catatTanda(kejadian.id, kontak.dusunKode, kontak.id, b.jenis, "SMS");
}

/** Idempoten per (kejadian, dusun, jenis). SUDAH ikut mengisi DITERIMA bila belum ada. */
export async function catatTanda(kejadianId: string, dusunKode: string, kontakId: string, jenis: "DITERIMA" | "DIUMUMKAN", jalur: "SMS" | "WEB") {
  const jenisSet = jenis === "DIUMUMKAN" ? (["DITERIMA", "DIUMUMKAN"] as const) : (["DITERIMA"] as const);
  for (const j of jenisSet) {
    const ada = await db.tandaTerima.findUnique({ where: { kejadianId_dusunKode_jenis: { kejadianId, dusunKode, jenis: j } } });
    if (ada) continue;
    await db.tandaTerima.create({ data: { kejadianId, dusunKode, kontakId, jenis: j, jalur } });
    await db.lini.create({ data: { kejadianId, jenis: j, dusunKode, keterangan: jalur } });
  }
}

/** Urutan kirim: dusun di area CAP dulu, lalu urutanKirim. Kirim ke kepala dusun (R4) dan relawan (R6). */
export async function kirimKejadian(kejadianId: string, dusunKodes?: string[]) {
  const k = await db.kejadian.findUniqueOrThrow({ where: { id: kejadianId } });
  const semua = await db.dusun.findMany({ where: dusunKodes?.length ? { kode: { in: dusunKodes } } : {} });
  semua.sort((a, b) => Number(b.diAreaCap) - Number(a.diAreaCap) || a.urutanKirim - b.urutanKirim);
  let terjadwal = 0;
  for (const d of semua) {
    const sudah = await db.lini.findFirst({ where: { kejadianId, dusunKode: d.kode, jenis: "SMS_TERKIRIM" } });
    if (sudah) continue;
    const kontak = await db.kontak.findMany({ where: { dusunKode: d.kode, peran: { in: ["R4", "R6"] } } });
    for (const c of kontak) {
      const token = await buatUndangan(c.id);
      const teks = formatSmsKejadian({ kode: k.kode, teksResmi: k.teksResmi, waktuData: k.dibuatPada, status: k.status, tautan: `${dasarUrl()}/k/${token}` });
      await kirimSms([c.nomor], teks, { kejadianId, dusunKode: d.kode });
      await db.lini.create({ data: { kejadianId, jenis: "SMS_TERKIRIM", dusunKode: d.kode, keterangan: c.peran } });
    }
    if (kontak.length) terjadwal++;
  }
  return terjadwal;
}

/** PRA-04: SMS uji. Membuat kejadian EXERCISE berlabel uji. */
export async function kirimUji(dusunKodes: string[], buatKejadianFn: () => Promise<{ id: string; kode: string }>) {
  const k = await buatKejadianFn();
  let terkirim = 0;
  for (const kode of dusunKodes) {
    const kontak = await db.kontak.findMany({ where: { dusunKode: kode, peran: { in: ["R4", "R5"] } } });
    for (const c of kontak) {
      await kirimSms([c.nomor], formatSmsUji(k.kode), { kejadianId: k.id, dusunKode: kode });
      await db.lini.create({ data: { kejadianId: k.id, jenis: "SMS_TERKIRIM", dusunKode: kode, keterangan: `UJI ${c.peran}` } });
      terkirim++;
    }
  }
  return { kejadianId: k.id, terkirim };
}

export async function eskalasiSms(dusunKode: string, kejadianId: string) {
  const k = await db.kejadian.findUniqueOrThrow({ where: { id: kejadianId } });
  const cadangan = await db.kontak.findMany({ where: { dusunKode, peran: "R5" } });
  for (const c of cadangan) {
    const token = await buatUndangan(c.id);
    await kirimSms([c.nomor], formatSmsKejadian({ kode: k.kode, teksResmi: k.teksResmi, waktuData: k.dibuatPada, status: k.status, tautan: `${dasarUrl()}/k/${token}` }), { kejadianId, dusunKode });
  }
}
