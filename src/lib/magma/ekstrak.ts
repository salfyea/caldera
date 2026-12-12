/** Cari teks resmi di respons yang disimpan. Bentuk asli dipetakan manusia (Acan); selain itu null. */
export function ekstrakTeks(d: unknown): { teks: string; id: string } | null {
  const o = (d && typeof d === "object" ? (Array.isArray(d) ? d[0] : (d as Record<string, unknown>).data ?? d) : null) as Record<string, unknown> | null;
  if (!o || typeof o !== "object") return null;
  for (const k of ["teks_resmi", "teksResmi", "deskripsi", "description", "rekomendasi"]) {
    if (typeof o[k] === "string" && o[k]) return { teks: o[k] as string, id: String(o.id ?? o.status_date ?? o.date ?? (o[k] as string).length) };
  }
  return null;
}
