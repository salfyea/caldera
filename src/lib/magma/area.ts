import "server-only";
import { bacaCache, simpanCache } from "./cache";
import { ambilCap, bacaAreaCap, bacaFeedCap, type AreaCap } from "./cap";

const FEED = "https://vsi.esdm.go.id/data/api/public/cap/feed";
const KUNCI = "cap/data";
const SEGAR_DETIK = 30 * 60;

export type DataCap = {
  area: AreaCap | null;
  /** Level aktivitas dari pesan terbaru yang membawanya, apa adanya. */
  level: { teks: string; terbit: string } | null;
  /** Titik tengah lingkaran pada pesan abu (VONA), yaitu posisi gunung menurut PVMBG. */
  puncak: { lat: number; lng: number } | null;
};

/**
 * Isi pesan CAP terbaru untuk gunung demo, dari feed publik (tanpa token).
 * Area berbentuk polygon didahulukan; kalau feed tidak bisa dibaca, simpanan lama tetap dipakai.
 */
export async function dataCapTerbaru(): Promise<DataCap> {
  const simpanan = await bacaCache(KUNCI);
  const lama = simpanan?.data as DataCap | undefined;
  if (lama && Date.now() - simpanan!.diambilPada.getTime() < SEGAR_DETIK * 1000) return lama;
  const gunung = process.env.MAGMA_GUNUNG_DEMO || "Semeru";
  const hasil: DataCap = { area: null, level: null, puncak: null };
  try {
    // Feed sudah urut terbaru; berhenti begitu ketiganya ketemu.
    const entri = bacaFeedCap(await ambilCap(FEED)).filter((e) => e.judul.toLowerCase().includes(gunung.toLowerCase())).slice(0, 6);
    for (const e of entri) {
      const isi = bacaAreaCap(await ambilCap(e.url), gunung);
      if (!isi) continue;
      if (!hasil.area || (!hasil.area.polygon.length && isi.polygon.length)) hasil.area = isi;
      if (!hasil.level && isi.level) hasil.level = { teks: isi.level, terbit: isi.terbit };
      if (!hasil.puncak && isi.lingkaran.length) hasil.puncak = { lat: isi.lingkaran[0].lat, lng: isi.lingkaran[0].lng };
      if (hasil.area?.polygon.length && hasil.level && hasil.puncak) break;
    }
  } catch {
    return lama ?? hasil;
  }
  if (!hasil.area && !hasil.level) return lama ?? hasil;
  await simpanCache(KUNCI, hasil, SEGAR_DETIK);
  return hasil;
}
