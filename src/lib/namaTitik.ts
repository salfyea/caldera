/** Fasilitas tanpa nama di OSM diberi sebutan dari dusun terdekat, bukan kode internal. */
export type TitikDusun = { nama: string; lat: number; lng: number };

const KODE_SAJA = /^(Fasilitas )?POI\d+$/;

export function namaTitik(nama: string | null | undefined, lat: number, lng: number, dusun: TitikDusun[]): string {
  if (nama && !KODE_SAJA.test(nama)) return nama;
  let dekat: { nama: string; meter: number; utara: number; timur: number } | null = null;
  for (const d of dusun) {
    const utara = (lat - d.lat) * 111_320;
    const timur = (lng - d.lng) * 111_320 * Math.cos((lat * Math.PI) / 180);
    const meter = Math.hypot(utara, timur);
    if (!dekat || meter < dekat.meter) dekat = { nama: d.nama.replace(/\s*\(fiktif\)/i, ""), meter, utara, timur };
  }
  if (!dekat) return "Lokasi belum bernama";
  if (dekat.meter < 100) return `Lokasi di ${dekat.nama}`;
  const arah = Math.abs(dekat.utara) >= Math.abs(dekat.timur)
    ? (dekat.utara > 0 ? "utara" : "selatan")
    : (dekat.timur > 0 ? "timur" : "barat");
  return `Lokasi ${Math.round(dekat.meter / 50) * 50} m ${arah} ${dekat.nama}`;
}
