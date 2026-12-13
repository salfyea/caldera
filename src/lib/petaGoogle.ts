/**
 * Peta dasar Google lewat Map Tiles API resmi (perlu kunci di NEXT_PUBLIC_GOOGLE_MAPS_KEY).
 * Kunci ini tampil di peramban, jadi wajib dibatasi di Google Cloud: hanya situs kita dan hanya Map Tiles API.
 */
export const GOOGLE = "https://tile.googleapis.com";
export const PETA_GOOGLE = [
  { nama: "Jalan (Google)", jenis: "roadmap" },
  { nama: "Satelit (Google)", jenis: "satellite" },
] as const;

const sesi = new Map<string, Promise<string | null>>();

/** Token sesi ubin. null = kunci ditolak atau Google tidak bisa dihubungi. */
export function sesiGoogle(kunci: string, jenis: string) {
  const id = `${jenis}:${kunci}`;
  let s = sesi.get(id);
  if (!s) {
    s = fetch(`${GOOGLE}/v1/createSession?key=${encodeURIComponent(kunci)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mapType: jenis, language: "id-ID", region: "ID" }),
    })
      .then(async (r) => (r.ok ? (((await r.json()) as { session?: string }).session ?? null) : null))
      .catch(() => null);
    sesi.set(id, s);
  }
  return s;
}
