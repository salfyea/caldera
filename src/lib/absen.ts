import "server-only";
import type { NextRequest } from "next/server";
import { bacaSesi } from "./auth/sesi";
import { loginDemoAktif } from "./auth/demo";
import { db } from "./db";
import { kejadianAktifDusun } from "./domain";
import { samarkanNomor } from "./audit";
import { UMUR_DARURAT_MS, type JenisTolong } from "./bantuan";

export const COOKIE_WARGA = "caldera_warga";
export const UMUR_WARGA_DETIK = 180 * 24 * 3600;

/** Akun warga dari cookie, atau null. Cookie staf tidak pernah dianggap akun warga. */
export async function wargaDariCookie(req: NextRequest) {
  const s = await bacaSesi(req.cookies.get(COOKIE_WARGA)?.value);
  return s?.peran === "WARGA" ? db.warga.findUnique({ where: { id: s.id } }) : null;
}

export async function catatLapor(wargaId: string, kejadianId: string, jenis: string) {
  await db.laporWarga.upsert({ where: { kejadianId_wargaId_jenis: { kejadianId, wargaId, jenis } }, create: { wargaId, kejadianId, jenis }, update: {} });
}

/**
 * Daftar absen untuk kabar yang sedang aktif di tiap dusun.
 * Selama masuk demo aktif, siapa pun bisa menjadi petugas, jadi nomor selalu disamarkan.
 */
export async function daftarAbsen(dusunKode?: string) {
  const demo = loginDemoAktif();
  const dusun = await db.dusun.findMany({ where: dusunKode ? { kode: dusunKode } : {}, orderBy: { urutanKirim: "asc" } });
  const warga = await db.warga.findMany({ where: { dusunKode: { in: dusun.map((d) => d.kode) } }, orderBy: { nama: "asc" }, take: 3000 });
  const kabar = new Map(await Promise.all(dusun.map(async (d) => [d.kode, (await kejadianAktifDusun(d.kode))?.id ?? null] as const)));
  const lapor = await db.laporWarga.findMany({
    where: { kejadianId: { in: [...kabar.values()].filter((x): x is string => !!x) }, wargaId: { in: warga.map((w) => w.id) } },
  });
  const waktu = new Map(lapor.map((l) => [`${l.kejadianId}:${l.wargaId}:${l.jenis}`, l.waktu.toISOString()]));
  const darurat = await db.darurat.findMany({ where: { wargaId: { in: warga.map((w) => w.id) }, waktu: { gt: new Date(Date.now() - UMUR_DARURAT_MS) } } });
  const titik = (x: number) => (demo ? Math.round(x * 1000) / 1000 : x);
  const tolong = new Map(darurat.map((d) => [d.wargaId, { jenis: d.jenis as JenisTolong, waktu: d.waktu.toISOString(), lat: titik(d.lat), lng: titik(d.lng), akurasi: demo ? Math.max(d.akurasi, 110) : d.akurasi }]));
  return {
    adaKabar: [...kabar.values()].some(Boolean),
    demo,
    warga: warga.map((w) => ({
      id: w.id,
      nama: w.nama,
      tolong: tolong.get(w.id) ?? null,
      nomor: demo ? samarkanNomor(w.nomor) : w.nomor,
      telp: demo ? null : w.nomor,
      dusun: dusun.find((d) => d.kode === w.dusunKode)?.nama ?? w.dusunKode,
      baca: waktu.get(`${kabar.get(w.dusunKode)}:${w.id}:BACA`) ?? null,
      tiba: waktu.get(`${kabar.get(w.dusunKode)}:${w.id}:DI_TITIK_KUMPUL`) ?? null,
    })),
  };
}

export type Absen = Awaited<ReturnType<typeof daftarAbsen>>;
