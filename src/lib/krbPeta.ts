/** Peta Kawasan Rawan Bencana gunung api dari BIG (Satu Peta). Bentuk dan teksnya dipakai apa adanya. */
export type ZonaKrb = {
  type: "Feature";
  geometry: { type: "Polygon" | "MultiPolygon"; coordinates: unknown[] };
  properties: { zona: 1 | 2 | 3; keterangan: string; terbit: string };
};

export const SUMBER_KRB = "https://kspservices.big.go.id/satupeta/rest/services/PUBLIK/SUMBER_DAYA_ALAM_DAN_LINGKUNGAN/MapServer/11";

/** Alamat query dengan isian tetap; hanya nama gunung (huruf dan spasi) yang boleh berubah. */
export function urlKrb(namaGunung: string) {
  const nama = namaGunung.replace(/[^A-Za-z ]/g, "").trim().toUpperCase();
  const q = new URLSearchParams({ where: `namobj='${nama}'`, outFields: "indga,remark,thterbit", outSR: "4326", maxAllowableOffset: "0.0001", geometryPrecision: "5", f: "geojson" });
  return `${SUMBER_KRB}/query?${q}`;
}

export function bacaKrb(json: unknown): ZonaKrb[] {
  const fitur = (json as { features?: unknown } | null)?.features;
  if (!Array.isArray(fitur)) return [];
  return fitur.flatMap((f): ZonaKrb[] => {
    const g = (f as { geometry?: ZonaKrb["geometry"] }).geometry;
    const p = (f as { properties?: Record<string, unknown> }).properties ?? {};
    const zona = Number(p.indga);
    if ((g?.type !== "Polygon" && g?.type !== "MultiPolygon") || (zona !== 1 && zona !== 2 && zona !== 3)) return [];
    return [{ type: "Feature", geometry: g, properties: { zona, keterangan: typeof p.remark === "string" ? p.remark : "", terbit: /^\d{4}$/.test(String(p.thterbit)) ? String(p.thterbit) : "" } }];
  }).sort((a, b) => a.properties.zona - b.properties.zona); // KRB III digambar paling atas
}
