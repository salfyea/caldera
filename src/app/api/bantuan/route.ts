import { z } from "zod";
import { wargaDariCookie } from "@/lib/absen";
import { JENIS_TOLONG, UMUR_DARURAT_MS, UMUR_POSISI_MS, type JenisTolong } from "@/lib/bantuan";
import { db } from "@/lib/db";
import { api, bacaJson, GalatServer, ipDari, ok } from "@/lib/http";
import { rateLimit } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

const Req = z.object({
  jenis: z.enum(Object.keys(JENIS_TOLONG) as [JenisTolong, ...JenisTolong[]]),
  lat: z.number().min(-11.5).max(6.5),
  lng: z.number().min(94).max(141.5),
  akurasi: z.number().min(0).max(100_000),
});

async function warga(req: Parameters<typeof wargaDariCookie>[0]) {
  const w = await wargaDariCookie(req);
  if (!w) throw new GalatServer("TIDAK_LOGIN", "Daftar absen dulu supaya petugas tahu siapa yang minta tolong");
  return w;
}

/** Status permintaan tolong sendiri dan petugas yang sedang membagikan posisinya. */
export const GET = api(async (req) => {
  const w = await warga(req);
  const d = await db.darurat.findUnique({ where: { wargaId: w.id } });
  const posisi = await db.posisiPetugas.findMany({ where: { waktu: { gt: new Date(Date.now() - UMUR_POSISI_MS) } }, take: 20 });
  const dusun = await db.dusun.findMany({ where: { kode: { in: posisi.map((p) => p.dusunKode) } } });
  return ok({
    darurat: d && d.waktu.getTime() > Date.now() - UMUR_DARURAT_MS ? { jenis: d.jenis, waktu: d.waktu.toISOString() } : null,
    petugas: posisi.map((p) => ({ nama: `Petugas ${dusun.find((x) => x.kode === p.dusunKode)?.nama ?? p.dusunKode}`, lat: p.lat, lng: p.lng, waktu: p.waktu.toISOString() })),
  });
});

export const POST = api(async (req) => {
  rateLimit(`tolong:${ipDari(req)}`, 12, 60);
  const w = await warga(req);
  const isi = Req.parse(await bacaJson(req));
  const data = { jenis: isi.jenis, lat: isi.lat, lng: isi.lng, akurasi: Math.round(isi.akurasi), waktu: new Date() };
  await db.darurat.upsert({ where: { wargaId: w.id }, create: { wargaId: w.id, ...data }, update: data });
  return ok({ ok: true });
});

export const DELETE = api(async (req) => {
  const w = await warga(req);
  await db.darurat.deleteMany({ where: { wargaId: w.id } });
  return ok({ ok: true });
});
