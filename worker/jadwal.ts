// Interval polling per endpoint (AGENTS.md A9.1). Jangan diturunkan.
export const JADWAL_DETIK = {
  statusDate: 60,
  venLatest: 120,
  var: 1800,
  capFeed: 60,
} as const;

// Jalur dari dokumentasi Postman publik (v2). Bisa ditimpa lewat .env bila berubah.
export const JALUR = {
  statusDate: process.env.MAGMA_PATH_STATUS_DATE || "/api/v2/volcano/list/status-date",
  venLatest: process.env.MAGMA_PATH_VEN_LATEST || "/api/v2/volcano/ven/latest",
  var: process.env.MAGMA_PATH_VAR || `/api/v2/volcano/var/${process.env.MAGMA_KODE_GUNUNG || "SMR"}`,
} as const;
