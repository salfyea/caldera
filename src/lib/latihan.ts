import "server-only";
import { db } from "./db";
import { buatUndangan } from "./auth/undangan";
import { GalatServer } from "./http";
import { buatKejadian } from "./magma/kejadian";
import { jadwalkanKontak, tandaiSms } from "./notifikasi/jadwal";
import { susunRapor, type CatatanLatihan } from "./rapor";
import { kirimSms } from "./sms/gateway";
import { formatSmsUji } from "./sms/format";

export const SUMBER_LATIHAN = "latihan";
export const MASA_LATIHAN_MS = 30 * 60_000;
const TEKS = "INI LATIHAN. Bukan kejadian sebenarnya. Kepala dusun: tekan “Saya sudah terima” di halaman dusun.";

export async function latihanAktif() {
  const k = await db.kejadian.findFirst({
    where: { sumber: SUMBER_LATIHAN, status: "EXERCISE", dibuatPada: { gte: new Date(Date.now() - MASA_LATIHAN_MS) } },
    orderBy: { dibuatPada: "desc" },
  });
  if (!k) return null;
  const selesai = await db.lini.findFirst({ where: { kejadianId: k.id, jenis: "LATIHAN_SELESAI" } });
  return selesai ? null : k;
}

/** PRA-05: kirim kabar berlabel UJI ke kepala dusun. Warga dan Peta Diam tidak terpengaruh. */
export async function mulaiLatihan() {
  if (await latihanAktif()) throw new GalatServer("VALIDASI", "Latihan sebelumnya masih berjalan. Akhiri dulu.");
  const { kejadian } = await buatKejadian({ sumber: SUMBER_LATIHAN, teksResmi: TEKS, idSumber: `${Date.now()}`, status: "EXERCISE" });
  const dusun = await db.dusun.findMany({ orderBy: { urutanKirim: "asc" } });
  let terkirim = 0;
  for (const d of dusun) {
    for (const c of await db.kontak.findMany({ where: { dusunKode: d.kode, peran: "R4" } })) {
      const n = await jadwalkanKontak(kejadian.id, c.id);
      try {
        await kirimSms([c.nomor], `${formatSmsUji(kejadian.kode)} ${(process.env.PUBLIC_BASE_URL ?? "http://localhost:3000").replace(/\/$/, "")}/k/${await buatUndangan(c.id)}`, { kejadianId: kejadian.id, dusunKode: d.kode });
        await tandaiSms(n?.id, (process.env.SMS_MODE ?? "simulasi") === "gateway" ? "SENT" : "SIMULATED");
      } catch {
        await tandaiSms(n?.id, "FAILED");
        continue;
      }
      await db.lini.create({ data: { kejadianId: kejadian.id, kontakId: c.id, jenis: "SMS_TERKIRIM", dusunKode: d.kode, keterangan: "UJI R4" } });
      terkirim++;
    }
  }
  return { kejadian, terkirim };
}

export async function selesaiLatihan() {
  const k = await latihanAktif();
  if (!k) throw new GalatServer("TIDAK_ADA", "Tidak ada latihan yang berjalan");
  await db.lini.create({ data: { kejadianId: k.id, jenis: "LATIHAN_SELESAI" } });
  return k;
}

export async function raporLatihan(batas = 5) {
  const daftar = await db.kejadian.findMany({ where: { sumber: SUMBER_LATIHAN, status: "EXERCISE" }, orderBy: { dibuatPada: "desc" }, take: batas });
  const ids = daftar.map((k) => k.id);
  const kirim = await db.lini.findMany({ where: { kejadianId: { in: ids }, jenis: "SMS_TERKIRIM" } });
  const tanda = await db.tandaTerima.findMany({ where: { kejadianId: { in: ids } } });
  const dusun = await db.dusun.findMany({ orderBy: { urutanKirim: "asc" }, select: { kode: true, nama: true } });
  const catatan: CatatanLatihan[] = daftar.map((k) => ({
    id: k.id, kode: k.kode, dibuatPada: k.dibuatPada.toISOString(),
    kirim: kirim.filter((l) => l.kejadianId === k.id && l.dusunKode).map((l) => ({ dusun: l.dusunKode!, waktu: l.waktu.toISOString() })),
    tanda: tanda.filter((t) => t.kejadianId === k.id).map((t) => ({ dusun: t.dusunKode, jenis: t.jenis, waktu: t.waktu.toISOString() })),
  }));
  return susunRapor(catatan, dusun);
}
