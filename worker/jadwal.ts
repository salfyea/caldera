// Interval polling per endpoint (AGENTS.md A9.1). Jangan diturunkan.
export const JADWAL_DETIK = {
  statusDate: 60,
  venLatest: 120,
  var: 1800,
  capFeed: 60,
} as const;

// Jalur endpoint MAGMA diisi dari .env oleh orang yang memegang dokumentasi (Acan).
export const JALUR = {
  statusDate: process.env.MAGMA_PATH_STATUS_DATE ?? "",
  venLatest: process.env.MAGMA_PATH_VEN_LATEST ?? "",
  var: process.env.MAGMA_PATH_VAR ?? "",
} as const;
