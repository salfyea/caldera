/** Kalimat tampilan untuk label zona. Tanpa data tidak boleh terbaca sebagai "aman". */
export function teksZonaKrb(label: string): string {
  const isi = label.startsWith("<") ? "" : label; // "<...>" = isian contoh lama
  return `Zona KRB (MAGMA): ${isi || "tidak ada data untuk titik ini, bukan berarti aman"}`;
}
