import { cekPeran } from "@/lib/auth/akses";
import { catatAudit } from "@/lib/audit";
import { db } from "@/lib/db";
import { api, bacaJson, GalatServer, ok } from "@/lib/http";
import { DroppingReq } from "@/lib/schema";

/** PASCA-04. Kategori hanya label (bukan inventaris). Bentuk lama dengan jumlahPaket tunggal ditolak oleh skema. */
export const POST = api(async (req) => {
  const s = await cekPeran(req, ["R2", "R3", "R6"]);
  const b = DroppingReq.parse(await bacaJson(req));
  if (!(await db.dusun.findUnique({ where: { kode: b.dusunTujuan } }))) throw new GalatServer("VALIDASI", "dusun tidak ada", "dusunTujuan");
  const total = b.isi.reduce((a, i) => a + i.jumlahPaket, 0);
  const d = await db.dropping.create({
    data: {
      lat: b.lat, lng: b.lng, sumberLokasi: b.sumberLokasi, jumlahPaket: total, dusunKode: b.dusunTujuan, pengisiId: s.id, nama: b.nama,
    },
  });
  await db.isiDropping.createMany({ data: b.isi.map((i) => ({ droppingId: d.id, kategori: i.kategori, jumlahPaket: i.jumlahPaket, keterangan: i.keterangan })) });
  await catatAudit({ siapa: s.id, tindakan: "DROPPING_DICATAT", objek: `${d.id} total=${total}` });
  return ok({ id: d.id, totalPaket: total });
});

/** Daftar bantuan untuk dasbor (R1, R2, R3, R6). */
export const GET = api(async (req) => {
  await cekPeran(req, ["R1", "R2", "R3", "R6"]);
  const baris = await db.dropping.findMany({ orderBy: { waktu: "desc" }, take: 50 });
  const dusun = await db.dusun.findMany();
  const out = [];
  for (const d of baris) {
    const isi = await db.isiDropping.findMany({ where: { droppingId: d.id } });
    out.push({
      id: d.id, nama: d.nama ?? `Titik bantuan ${d.id.slice(-4)}`, dusunKode: d.dusunKode, dusunNama: dusun.find((x) => x.kode === d.dusunKode)?.nama ?? d.dusunKode,
      totalPaket: d.jumlahPaket, isi: isi.map((i) => ({ kategori: i.kategori, jumlahPaket: i.jumlahPaket })), tiba: d.tiba, waktu: d.waktu.toISOString(),
    });
  }
  return ok({ dropping: out });
});
