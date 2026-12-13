import { z } from "zod";
import { catatLapor, COOKIE_WARGA, UMUR_WARGA_DETIK, wargaDariCookie } from "@/lib/absen";
import { samarkanNomor } from "@/lib/audit";
import { loginDemoAktif } from "@/lib/auth/demo";
import { cocokSandi, hashSandi } from "@/lib/auth/sandi";
import { buatSesi, opsiCookieSesi } from "@/lib/auth/sesi";
import { db } from "@/lib/db";
import { kejadianAktifDusun } from "@/lib/domain";
import { api, bacaJson, GalatServer, ipDari, ok } from "@/lib/http";
import { rapikanNomor } from "@/lib/nomorHp";
import { rateLimit } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

const Req = z.object({
  kodeDusun: z.string().max(10),
  nomor: z.string().max(24),
  pin: z.string().regex(/^\d{6}$/, "PIN harus 6 angka"),
  nama: z.string().trim().max(40).optional(),
  setuju: z.boolean().optional(),
});

const ringkas = (w: { nama: string; nomor: string; dusunKode: string }) => ({ nama: w.nama, nomor: samarkanNomor(w.nomor), dusunKode: w.dusunKode });

export const GET = api(async (req) => {
  const w = await wargaDariCookie(req);
  return ok({ akun: w ? ringkas(w) : null, demo: loginDemoAktif() });
});

/** Satu pintu untuk daftar dan masuk: nomor baru didaftarkan, nomor lama harus cocok PIN-nya. */
export const POST = api(async (req) => {
  rateLimit(`akun-warga:${ipDari(req)}`, 10, 60);
  const isi = Req.parse(await bacaJson(req));
  const nomor = rapikanNomor(isi.nomor);
  if (!nomor) throw new GalatServer("VALIDASI", "Nomor HP tidak dikenali. Contoh: 0812 3456 7890", "nomor");
  rateLimit(`akun-warga-nomor:${nomor}`, 5, 15 * 60);
  const d = await db.dusun.findUnique({ where: { kode: isi.kodeDusun } });
  if (!d) throw new GalatServer("TIDAK_ADA", "Dusun tidak ada");

  let w = await db.warga.findUnique({ where: { nomor } });
  if (w) {
    if (!(await cocokSandi(w.hashPin, isi.pin))) throw new GalatServer("VALIDASI", "Nomor ini sudah terdaftar dan PIN tidak cocok", "pin");
    if (w.dusunKode !== d.kode) w = await db.warga.update({ where: { id: w.id }, data: { dusunKode: d.kode } });
  } else {
    if (!isi.nama || isi.nama.length < 2) throw new GalatServer("VALIDASI", "Isi nama panggilan untuk mendaftar", "nama");
    if (!isi.setuju) throw new GalatServer("VALIDASI", "Centang persetujuan untuk mendaftar", "setuju");
    w = await db.warga.create({ data: { nama: isi.nama, nomor, hashPin: await hashSandi(isi.pin), dusunKode: d.kode } });
  }

  // Yang sudah ditekan di HP ini sebelum masuk ikut tercatat atas nama akun ini.
  const perangkat = req.headers.get("x-token-perangkat");
  const k = await kejadianAktifDusun(d.kode);
  if (perangkat && k) {
    for (const b of await db.bacaWarga.findMany({ where: { kejadianId: k.id, tokenPerangkat: perangkat } })) await catatLapor(w.id, k.id, b.jenis);
  }

  const res = ok({ akun: ringkas(w) });
  res.cookies.set(COOKIE_WARGA, await buatSesi({ id: w.id, peran: "WARGA", nama: w.nama }, UMUR_WARGA_DETIK), { ...opsiCookieSesi(), maxAge: UMUR_WARGA_DETIK });
  return res;
});

/** Keluar; dengan ?hapus=1 akun, nomor, dan catatan absennya dihapus. */
export const DELETE = api(async (req) => {
  if (req.nextUrl.searchParams.get("hapus") === "1") {
    const w = await wargaDariCookie(req);
    if (!w) throw new GalatServer("TIDAK_LOGIN", "Silakan masuk dulu");
    await db.$transaction([
      db.darurat.deleteMany({ where: { wargaId: w.id } }),
      db.laporWarga.deleteMany({ where: { wargaId: w.id } }),
      db.warga.delete({ where: { id: w.id } }),
    ]);
  }
  const res = ok({ ok: true });
  res.cookies.set(COOKIE_WARGA, "", { ...opsiCookieSesi(), maxAge: 0 });
  return res;
});
