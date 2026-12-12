/** Kalimat tampilan untuk label zona. Tanpa data tidak boleh terbaca sebagai "aman". */
export function teksZonaKrb(label: string): string {
  const isi = label.startsWith("<") ? "" : label; // "<...>" = isian contoh lama
  return `Zona KRB (MAGMA): ${isi || "tidak ada data untuk titik ini, bukan berarti aman"}`;
}

export type KrbTitik = { label: string | null; diperiksaPada: string };

/** Untuk titik fasilitas: "belum diperiksa" dibedakan dari "diperiksa, tidak ada data". */
export function teksKrbTitik(k: KrbTitik | null | undefined): string {
  return k ? teksZonaKrb(k.label ?? "") : "Zona KRB (MAGMA): belum berhasil diperiksa";
}
