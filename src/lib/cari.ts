/** Sambungan web ke aplikasi Android CALDERA Cari. Peramban tidak bisa memancarkan Bluetooth sendiri. */

/** Alamat berkas pemasang (mis. "/unduh/caldera-cari.apk"). null selama APK belum diuji dan dibagikan. */
export const BERKAS_APK: string | null = "/unduh/caldera-cari.apk?v=0.7";

/** DSN01..DSN12 menjadi 1..12, urutan yang sama dengan daftar dusun di aplikasi; selain itu 0. */
export function nomorDusun(kode?: string | null) {
  const n = Number(/^DSN(\d{2})$/.exec(kode ?? "")?.[1] ?? 0);
  return n >= 1 && n <= 12 ? n : 0;
}

/**
 * Tautan intent Android. Hanya membuka layar aplikasi; sinyal baru menyala setelah pengguna menekan tombol.
 * Bila aplikasi belum terpasang, peramban membuka halaman panduan.
 */
export function tautanAplikasi(peran: "warga" | "tim", asal: string, kodeDusun?: string | null) {
  const nomor = peran === "warga" ? nomorDusun(kodeDusun) : 0;
  const kembali = encodeURIComponent(`${asal}/cari?belum=1`);
  return `intent://${peran}${nomor ? `?dusun=${nomor}` : ""}#Intent;scheme=calderacari;package=id.caldera.cari;S.browser_fallback_url=${kembali};end`;
}
