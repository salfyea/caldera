export type Balasan = { jenis: "DITERIMA" | "DIUMUMKAN"; kode?: string };

/** Tidak peka huruf besar, toleran spasi dan tanda baca: "YA KQ7M", "ya, kq7m.", "SUDAH". */
export function parseBalasan(teks: string): Balasan | null {
  const t = teks.trim().toUpperCase().replace(/[^A-Z0-9\s]/g, " ").split(/\s+/).filter(Boolean);
  if (t.length === 0 || t.length > 3) return null;
  const jenis = t[0] === "YA" ? "DITERIMA" : t[0] === "SUDAH" ? "DIUMUMKAN" : null;
  if (!jenis) return null;
  const kode = t[1];
  if (kode && !/^[A-Z0-9]{4}$/.test(kode)) return null;
  return { jenis, ...(kode ? { kode } : {}) };
}
