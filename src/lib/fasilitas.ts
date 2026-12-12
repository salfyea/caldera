import "server-only";
import fs from "node:fs";
import path from "node:path";

export type Fasilitas = { id: string; nama: string; lat: number; lng: number };

/** Fasilitas kandidat titik bantuan yang masuk matriks analisis (paket 05D). */
export function kandidatFasilitas(): Fasilitas[] {
  const berkas = path.join(process.cwd(), "data/gis/05d/kandidat_review.geojson");
  const g = JSON.parse(fs.readFileSync(berkas, "utf-8")) as { features: { properties: Fasilitas & { dalam_matriks_05d: unknown } }[] };
  return g.features
    .map((f) => f.properties)
    .filter((p) => String(p.dalam_matriks_05d).toLowerCase() === "true")
    .map((p) => ({ id: p.id, nama: p.nama, lat: Number(p.lat), lng: Number(p.lng) }));
}
