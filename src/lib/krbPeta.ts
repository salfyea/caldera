/**
 * Peta Kawasan Rawan Bencana gunung api: geoportal Kabupaten Malang (skala 1:25.000), cadangan BIG (Satu Peta).
 * Teks dipakai apa adanya; garis hanya disederhanakan beberapa meter supaya ringan di HP.
 */
export type ZonaKrb = {
  type: "Feature";
  geometry: { type: "Polygon" | "MultiPolygon"; coordinates: unknown[] };
  properties: { zona: 1 | 2 | 3; keterangan: string; terbit: string };
};

export const SUMBER_KRB = "https://kspservices.big.go.id/satupeta/rest/services/PUBLIK/SUMBER_DAYA_ALAM_DAN_LINGKUNGAN/MapServer/11";

const WFS_MALANG = "https://malangkab.ina-sdi.or.id/geoserver/palapa/wfs";

export function urlKrbMalang(namaGunung: string) {
  const nama = namaGunung.replace(/[^A-Za-z ]/g, "").trim().toUpperCase();
  const q = new URLSearchParams({ service: "WFS", version: "2.0.0", request: "GetFeature", typeNames: "palapa:LETUSANGUNUNGAPI_AR_25K", CQL_FILTER: `NAMOBJ ILIKE '%${nama}%'`, count: "50", srsName: "EPSG:4326", outputFormat: "application/json" });
  return `${WFS_MALANG}?${q}`;
}

type Titik = [number, number];

/** Douglas-Peucker: buang titik yang menyimpang kurang dari `batas` derajat. */
export function sederhanakan(garis: Titik[], batas: number): Titik[] {
  if (garis.length <= 4) return garis;
  const simpan = new Uint8Array(garis.length);
  simpan[0] = simpan[garis.length - 1] = 1;
  const antre: [number, number][] = [[0, garis.length - 1]];
  while (antre.length) {
    const [a, b] = antre.pop()!;
    const [ax, ay] = garis[a], dx = garis[b][0] - ax, dy = garis[b][1] - ay;
    const panjang = dx * dx + dy * dy;
    let jauh = 0, di = 0;
    for (let i = a + 1; i < b; i++) {
      const t = panjang ? Math.max(0, Math.min(1, ((garis[i][0] - ax) * dx + (garis[i][1] - ay) * dy) / panjang)) : 0;
      const d = Math.hypot(garis[i][0] - ax - t * dx, garis[i][1] - ay - t * dy);
      if (d > jauh) { jauh = d; di = i; }
    }
    if (jauh > batas) { simpan[di] = 1; antre.push([a, di], [di, b]); }
  }
  const hasil = garis.filter((_, i) => simpan[i]);
  return hasil.length >= 4 ? hasil : garis;
}

const BATAS = 0.00008; // sekitar 9 meter
const ringkas = (c: unknown[]): unknown[] => {
  const isi = c as unknown[][];
  if (typeof isi[0]?.[0] === "number") return sederhanakan(isi as unknown as Titik[], BATAS).map(([x, y]) => [+x.toFixed(5), +y.toFixed(5)]);
  return isi.map(ringkas);
};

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
    // Nama kolom di geoportal Malang huruf besar, di BIG huruf kecil.
    const p = Object.fromEntries(Object.entries((f as { properties?: Record<string, unknown> }).properties ?? {}).map(([k, v]) => [k.toLowerCase(), v]));
    const zona = Number(p.indga);
    if ((g?.type !== "Polygon" && g?.type !== "MultiPolygon") || (zona !== 1 && zona !== 2 && zona !== 3)) return [];
    return [{ type: "Feature", geometry: { type: g.type, coordinates: ringkas(g.coordinates) }, properties: { zona, keterangan: typeof p.remark === "string" ? p.remark : "", terbit: /^\d{4}$/.test(String(p.thterbit)) ? String(p.thterbit) : "" } }];
  }).sort((a, b) => a.properties.zona - b.properties.zona); // KRB III digambar paling atas
}
