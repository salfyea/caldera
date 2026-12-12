import { cekPeran } from "@/lib/auth/akses";
import { samarkanNomor } from "@/lib/audit";
import { db } from "@/lib/db";
import { api, ok } from "@/lib/http";

/** Dusun + kontak untuk dasbor desa. Nomor tersamar; tidak ada data warga. */
export const GET = api(async (req) => {
  await cekPeran(req, ["R1", "R2", "R3"]);
  const dusun = await db.dusun.findMany({ orderBy: { urutanKirim: "asc" } });
  const kontak = await db.kontak.findMany({ orderBy: { urutan: "asc" } });
  return ok({
    dusun: dusun.map((d) => ({
      kode: d.kode, nama: d.nama, jumlahRumah: d.jumlahRumah,
      kontak: kontak.filter((k) => k.dusunKode === d.kode).map((k) => ({ id: k.id, peran: k.peran, nama: k.nama, nomor: samarkanNomor(k.nomor), lulusUji: k.lulusUji })),
    })),
  });
});
