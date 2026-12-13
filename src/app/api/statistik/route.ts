import { daftarAbsen } from "@/lib/absen";
import { cekPeran } from "@/lib/auth/akses";
import { db } from "@/lib/db";
import { api, ok } from "@/lib/http";
import { urutkanPrioritas } from "@/lib/prioritas";

export const dynamic = "force-dynamic";

/** Ringkasan untuk BPBD: hanya angka per dusun, tanpa nama atau nomor warga. */
export const GET = api(async (req) => {
  await cekPeran(req, ["R1", "R2"]);
  const [dusun, bantuan, isi, absen, ruasTutup] = await Promise.all([
    db.dusun.findMany({ orderBy: { urutanKirim: "asc" } }),
    db.dropping.findMany(),
    db.isiDropping.findMany(),
    daftarAbsen(),
    db.ruasJalan.count({ where: { status: "TUTUP" } }),
  ]);
  const tiba = new Set(bantuan.filter((b) => b.tiba).map((b) => b.id));
  const perKategori = new Map<string, number>();
  for (const i of isi) if (tiba.has(i.droppingId)) perKategori.set(i.kategori, (perKategori.get(i.kategori) ?? 0) + i.jumlahPaket);
  const baris = dusun.map((d) => {
    const milik = bantuan.filter((b) => b.dusunKode === d.kode);
    const warga = absen.warga.filter((w) => w.dusun === d.nama);
    const paket = (sudah: boolean) => milik.filter((b) => b.tiba === sudah).reduce((a, b) => a + b.jumlahPaket, 0);
    return {
      kode: d.kode, nama: d.nama, lat: d.lat, lng: d.lng, jumlahRumah: d.jumlahRumah, labelKrb: d.labelKrb, diAreaCap: d.diAreaCap,
      paketTiba: paket(true), paketMenunggu: paket(false),
      tolong: warga.filter((w) => w.tolong).length,
      terdaftar: warga.length,
      belumLapor: absen.adaKabar ? warga.filter((w) => !w.baca && !w.tiba).length : 0,
    };
  });
  return ok({
    dusun: urutkanPrioritas(baris),
    perKategori: [...perKategori].map(([kategori, jumlahPaket]) => ({ kategori, jumlahPaket })).sort((a, b) => b.jumlahPaket - a.jumlahPaket),
    ruasTutup,
  });
});
