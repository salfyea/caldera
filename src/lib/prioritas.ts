/**
 * Urutan penerima bantuan dari hal yang tercatat saja: permintaan tolong, paket yang sudah tiba,
 * dan warga yang belum lapor. Tidak memakai status gunung atau zona, dan tidak menilai bahaya.
 */
export type BahanPrioritas = { kode: string; jumlahRumah: number; paketTiba: number; paketMenunggu: number; tolong: number; belumLapor: number };

const cakupan = (d: BahanPrioritas) => (d.jumlahRumah > 0 ? d.paketTiba / d.jumlahRumah : 0);

export function urutkanPrioritas<T extends BahanPrioritas>(daftar: T[]): T[] {
  return [...daftar].sort((a, b) =>
    b.tolong - a.tolong || cakupan(a) - cakupan(b) || b.belumLapor - a.belumLapor || b.jumlahRumah - a.jumlahRumah || a.kode.localeCompare(b.kode));
}

/** Alasan yang bisa dibaca orang, supaya urutan bisa diperiksa dan dibantah. */
export function alasanPrioritas(d: BahanPrioritas): string[] {
  const a: string[] = [];
  if (d.tolong) a.push(`${d.tolong} warga minta tolong`);
  if (!d.paketTiba) a.push("belum ada paket tiba");
  else if (d.paketTiba < d.jumlahRumah) a.push(`baru ${d.paketTiba} paket untuk ${d.jumlahRumah} rumah`);
  else a.push("paket tiba sudah sebanyak jumlah rumah");
  if (d.paketMenunggu) a.push(`${d.paketMenunggu} paket menunggu konfirmasi`);
  if (d.belumLapor) a.push(`${d.belumLapor} warga terdaftar belum lapor`);
  return a;
}
