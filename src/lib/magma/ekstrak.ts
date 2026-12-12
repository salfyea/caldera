// Pemetaan respons MAGMA v2 (bentuk dari dokumentasi Postman publik) ke teks kejadian.
// Teks disusun HANYA dari field resmi apa adanya (nama, level, status, tanggal, waktu); tidak ada tafsiran.
// Teks rekomendasi/VAR panjang (kata per kata) belum dipetakan: perlu endpoint detail VAR/Laporan Khusus.

export type Ekstrak = { teks: string; id: string; teksUtuh: boolean };

function teksEksplisit(d: Record<string, unknown>): string | null {
  const t = d.teks_resmi;
  return typeof t === "string" && t.trim().length > 0 ? t : null;
}

const sama = (a: unknown, b: string) => typeof a === "string" && a.trim().toLowerCase() === b.trim().toLowerCase();

/** GET /api/v2/volcano/list/status-date -> { latest: [{ level, status, jumlah, daftar_gunungapi: [{name, date}] }] } */
export function ekstrakStatus(data: unknown, gunung: string): Ekstrak | null {
  const latest = (data as { latest?: unknown })?.latest;
  if (!Array.isArray(latest)) return null;
  for (const t of latest as { level?: number; status?: string; daftar_gunungapi?: { name?: string; date?: string }[] }[]) {
    const g = t.daftar_gunungapi?.find((x) => sama(x.name, gunung));
    if (g && t.status !== undefined && t.level !== undefined) {
      const utuh = teksEksplisit(g as Record<string, unknown>);
      return { teks: utuh ?? `${g.name}: Level ${t.level} (${t.status}), berlaku sejak ${g.date ?? "-"}`, id: `${t.level}|${g.date ?? ""}`, teksUtuh: !!utuh };
    }
  }
  return null;
}

/** GET /api/v2/volcano/ven/latest -> { success, data: { id, code_ga, nama_gunung_api, local_datetime, time_zone, ... } } */
export function ekstrakVen(data: unknown, gunung: string): Ekstrak | null {
  const d = (data as { data?: Record<string, unknown> })?.data;
  if (!d || typeof d !== "object") return null;
  if (!sama(d.nama_gunung_api, gunung) && !sama(d.code_ga, gunung)) return null;
  const utuh = teksEksplisit(d);
  return { teks: utuh ?? `Letusan ${d.nama_gunung_api}, ${d.local_datetime ?? ""} ${d.time_zone ?? ""}`.trim(), id: String(d.id ?? d.iso_datetime), teksUtuh: !!utuh };
}
