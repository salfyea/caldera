// Isi label zona KRB tiap dusun dan titik fasilitas dari endpoint publik MAGMA (tanpa token). Aman diulang.
import { db } from "../src/lib/db";
import { kandidatFasilitas } from "../src/lib/fasilitas";
import { simpanKrbTitik } from "../src/lib/krbTitik";
import { ambilLabelKrb } from "../src/lib/magma/lokasi";

const ditolak = (e: unknown) => /MAGMA (403|429)/.test(String(e));

async function coba(lat: number, lng: number) {
  for (let ke = 1; ; ke++) {
    try {
      return await ambilLabelKrb(lat, lng);
    } catch (e) {
      if (ke >= 3 || ditolak(e)) throw e; // ditolak layanan: jangan diulang
      await new Promise((r) => setTimeout(r, 2000));
    }
  }
}

let beruntun = 0, berhenti = false;

async function periksa<T extends { lat: number; lng: number }>(nama: string, daftar: T[], simpan: (t: T, label: string | null) => Promise<unknown>) {
  let terisi = 0, kosong = 0, gagal = 0;
  for (const t of daftar) {
    if (berhenti) break;
    try {
      const label = await coba(t.lat, t.lng);
      await simpan(t, label);
      if (label) terisi++; else kosong++;
      beruntun = 0;
    } catch (e) {
      gagal++;
      if (ditolak(e) || ++beruntun >= 2) berhenti = true; // jangan menahan build atau memaksa layanan
    }
  }
  console.log(`label KRB ${nama}: ${terisi} terisi, ${kosong} tanpa data, ${gagal} gagal, ${daftar.length - terisi - kosong - gagal} dilewati`);
}

async function main() {
  await periksa("dusun", await db.dusun.findMany({ orderBy: { urutanKirim: "asc" } }), (d, label) => db.dusun.update({ where: { kode: d.kode }, data: { labelKrb: label } }));
  await periksa("fasilitas", kandidatFasilitas(), (f, label) => simpanKrbTitik(f.id, label));
}

main().finally(() => db.$disconnect());
