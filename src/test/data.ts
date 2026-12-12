import { db } from "@/lib/db";

export async function resetData() {
  for (const m of ["pengirimanNotifikasi", "notifikasi", "langgananPush", "lini", "tandaTerima", "eskalasi", "bacaWarga", "isianManual", "isiDropping", "dropping", "undangan", "kontak", "kejadian", "dusun", "logAudit", "kuotaHarian", "tokenMagma", "cacheApi", "ruasJalan", "akun"] as const) {
    await (db[m] as unknown as { deleteMany: () => Promise<unknown> }).deleteMany();
  }
  await db.dusun.create({ data: { kode: "DSN01", nama: "Dusun Satu", lat: -8.1, lng: 112.9, jumlahRumah: 10, urutanKirim: 1, desaId: "D1", diAreaCap: true } });
  await db.dusun.create({ data: { kode: "DSN02", nama: "Dusun Dua", lat: -8.2, lng: 112.9, jumlahRumah: 10, urutanKirim: 2, desaId: "D1" } });
  for (const [d, n] of [["DSN01", 1], ["DSN02", 2]] as const) {
    await db.kontak.create({ data: { dusunKode: d, peran: "R4", nama: "KD", nomor: `+6280000000${n}1`, urutan: 1 } });
    await db.kontak.create({ data: { dusunKode: d, peran: "R5", nama: "CD", nomor: `+6280100000${n}1`, urutan: 2 } });
  }
}
