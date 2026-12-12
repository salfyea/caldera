import "server-only";
import { catatAudit, samarkanNomor } from "../audit";
import { buatUndangan } from "../auth/undangan";
import { db } from "../db";
import { formatSmsKejadian, formatSmsUji } from "./format";
import { kirimSms, normalisasiNomor } from "./gateway";
import { parseBalasan } from "./parse";
import { GalatServer } from "../http";
import { jadwalkanKontak, tandaiSms } from "../notifikasi/jadwal";
import { sumberTeks } from "../atribusi";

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
  if (!b.kode) {
    const kiriman = await db.lini.findMany({
      where: { kontakId: kontak.id, jenis: { in: ["SMS_TERKIRIM", "SMS_CADANGAN_TERKIRIM"] }, waktu: { gte: new Date(Date.now() - 24 * 3600_000) } },
      orderBy: { waktu: "desc" }, take: 20,
    });
    const ids = [...new Set(kiriman.map((x) => x.kejadianId).filter((x): x is string => !!x))];
    if (ids.length === 1) kejadian = await db.kejadian.findUnique({ where: { id: ids[0] } });
  }
  if (!kejadian) return catatTakDikenal("kode kejadian tidak ketemu");
  const kiriman = await db.lini.findFirst({ where: { kejadianId: kejadian.id, kontakId: kontak.id, jenis: { in: ["SMS_TERKIRIM", "SMS_CADANGAN_TERKIRIM"] } } });
  if (!kiriman) return catatTakDikenal("kontak belum menerima pesan kejadian ini");

  // Balasan YA untuk pesan uji dalam 5 menit -> lulus uji (PRA-04)
  if (kejadian.status === "EXERCISE" && kejadian.sumber === "latihan") {
    await catatTanda(kejadian.id, kontak.dusunKode, kontak.id, b.jenis, "SMS");
    return;
  }
  if (kejadian.status === "EXERCISE") {
    if (b.jenis === "DITERIMA" && Date.now() - kejadian.dibuatPada.getTime() <= 5 * 60_000) {
      await db.kontak.update({ where: { id: kontak.id }, data: { lulusUji: true } });
      await db.lini.create({ data: { kejadianId: kejadian.id, jenis: "UJI_LULUS", dusunKode: kontak.dusunKode } });
      await catatAudit({ siapa: `kontak:${kontak.id}`, tindakan: "UJI_LULUS", objek: kejadian.id });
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
    await catatAudit({ siapa: `kontak:${kontakId}`, tindakan: `TANDA_${j}`, objek: `${kejadianId}/${dusunKode}` });
  }
}

/** Urutan kirim: dusun di area CAP dulu, lalu urutanKirim. Kirim ke kepala dusun (R4) dan relawan (R6). */
export async function kirimKejadian(kejadianId: string, dusunKodes?: string[]) {
  const k = await db.kejadian.findUniqueOrThrow({ where: { id: kejadianId } });
  if (k.status === "ACTUAL" && !k.teksResmiUtuh) throw new GalatServer("DILARANG", "Teks resmi utuh belum tersedia; SMS kejadian ditahan");
  const semua = await db.dusun.findMany({ where: dusunKodes?.length ? { kode: { in: dusunKodes } } : {} });
  semua.sort((a, b) => Number(b.diAreaCap) - Number(a.diAreaCap) || a.urutanKirim - b.urutanKirim);
  let terjadwal = 0;
  for (const d of semua) {
    const kontak = await db.kontak.findMany({ where: { dusunKode: d.kode, peran: { in: ["R4", "R6"] } } });
    let terkirimDusun = false;
    for (const c of kontak) {
      const sudah = await db.lini.findFirst({ where: { kejadianId, kontakId: c.id, jenis: "SMS_TERKIRIM" } });
      if (sudah) continue;
      const notifikasi = await jadwalkanKontak(kejadianId, c.id);
      const token = await buatUndangan(c.id);
      const teks = formatSmsKejadian({ sumber: sumberTeks(k.sumber), kode: k.kode, teksResmi: k.teksResmi, waktuData: k.dibuatPada, status: k.status, tautan: `${dasarUrl()}/k/${token}` });
      try {
        await kirimSms([c.nomor], teks, { kejadianId, dusunKode: d.kode });
        await tandaiSms(notifikasi?.id, (process.env.SMS_MODE ?? "simulasi") === "gateway" ? "SENT" : "SIMULATED");
      } catch (e) {
        await tandaiSms(notifikasi?.id, "FAILED");
        throw e;
      }
      await db.lini.create({ data: { kejadianId, kontakId: c.id, jenis: "SMS_TERKIRIM", dusunKode: d.kode, keterangan: c.peran } });
      await catatAudit({ siapa: "sistem", tindakan: "SMS_TERKIRIM", objek: `${kejadianId}/${d.kode}/${c.id}` });
      terkirimDusun = true;
    }
    if (terkirimDusun) terjadwal++;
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
      await db.lini.create({ data: { kejadianId: k.id, kontakId: c.id, jenis: "SMS_TERKIRIM", dusunKode: kode, keterangan: `UJI ${c.peran}` } });
      terkirim++;
    }
  }
  return { kejadianId: k.id, terkirim };
}

export async function eskalasiSms(dusunKode: string, kejadianId: string) {
  const k = await db.kejadian.findUniqueOrThrow({ where: { id: kejadianId } });
  const cadangan = await db.kontak.findMany({ where: { dusunKode, peran: "R5" } });
  for (const c of cadangan) {
    const sudah = await db.lini.findFirst({ where: { kejadianId, kontakId: c.id, jenis: "SMS_CADANGAN_TERKIRIM" } });
    if (sudah) continue;
    const notifikasi = await jadwalkanKontak(kejadianId, c.id, "CADANGAN");
    const token = await buatUndangan(c.id);
    try {
      await kirimSms([c.nomor], formatSmsKejadian({ sumber: sumberTeks(k.sumber), kode: k.kode, teksResmi: k.teksResmi, waktuData: k.dibuatPada, status: k.status, tautan: `${dasarUrl()}/k/${token}` }), { kejadianId, dusunKode });
      await tandaiSms(notifikasi?.id, (process.env.SMS_MODE ?? "simulasi") === "gateway" ? "SENT" : "SIMULATED");
    } catch (e) {
      await tandaiSms(notifikasi?.id, "FAILED");
      throw e;
    }
    await db.lini.create({ data: { kejadianId, kontakId: c.id, jenis: "SMS_CADANGAN_TERKIRIM", dusunKode, keterangan: c.peran } });
    await catatAudit({ siapa: "sistem", tindakan: "SMS_CADANGAN_TERKIRIM", objek: `${kejadianId}/${dusunKode}/${c.id}` });
  }
}
