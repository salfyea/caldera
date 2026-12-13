/** Aman dipakai di klien maupun server. */
export const JENIS_TOLONG = {
  TERJEBAK: "Saya terjebak",
  TERLUKA: "Ada yang terluka",
  ANGKUT: "Butuh diantar",
} as const;
export type JenisTolong = keyof typeof JENIS_TOLONG;

export const UMUR_DARURAT_MS = 24 * 3600 * 1000;
export const UMUR_POSISI_MS = 30 * 60 * 1000;
