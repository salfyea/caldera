// Isi label zona KRB tiap dusun dari endpoint publik MAGMA (tanpa token). Aman diulang.
import { db } from "../src/lib/db";
import { ambilLabelKrb } from "../src/lib/magma/lokasi";

async function coba(lat: number, lng: number) {
  for (let ke = 1; ; ke++) {
    try {
      return await ambilLabelKrb(lat, lng);
    } catch (e) {
      if (ke >= 3) throw e;
      await new Promise((r) => setTimeout(r, 2000));
    }
  }
}

async function main() {
  let terisi = 0, kosong = 0, gagal = 0, beruntun = 0;
  for (const d of await db.dusun.findMany({ orderBy: { urutanKirim: "asc" } })) {
    try {
      const label = await coba(d.lat, d.lng);
      await db.dusun.update({ where: { kode: d.kode }, data: { labelKrb: label } });
      if (label) terisi++; else kosong++;
      beruntun = 0;
    } catch {
      gagal++;
      if (++beruntun >= 2) break; // server MAGMA tidak terjangkau; jangan menahan build
    }
  }
  console.log(`label KRB: ${terisi} terisi, ${kosong} tanpa data, ${gagal} gagal diambil`);
}

main().finally(() => db.$disconnect());
