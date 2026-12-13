import { XMLParser } from "fast-xml-parser";

/** Data terbuka BMKG: prakiraan cuaca desa dan peringatan dini cuaca (CAP). Teks dipakai apa adanya. */
export const ADM4_BAWAAN = "35.08.03.2005"; // Sumberwuluh, Candipuro, Lumajang
export const RSS_PERINGATAN = "https://www.bmkg.go.id/alerts/nowcast/id/rss.xml";
/** Kecamatan di Lumajang yang berada di sekitar Semeru dan aliran sungainya. */
const SEKITAR = ["Candipuro", "Pronojiwo", "Pasrujambe", "Pasirian", "Tempeh", "Senduro"];

export type Jam = { jam: string; tanggal: string; cuaca: string; suhu: number; lembap: number; angin: string; kecepatan: number };

const ARAH: Record<string, string> = { N: "utara", NE: "timur laut", E: "timur", SE: "tenggara", S: "selatan", SW: "barat daya", W: "barat", NW: "barat laut" };
export type Peringatan = { judul: string; isi: string; sampai: string; kecamatan: string[] };

const parser = new XMLParser({ removeNSPrefix: true, parseTagValue: false, trimValues: true });
const daftar = <T,>(x: T | T[] | undefined): T[] => (x === undefined ? [] : Array.isArray(x) ? x : [x]);
const teks = (x: unknown) => (typeof x === "string" ? x : "");
const aman = (xml: string) => xml.length <= 1_000_000 && !/<!DOCTYPE|<!ENTITY/i.test(xml);

/** Empat waktu prakiraan berikutnya. */
export function bacaPrakiraan(json: unknown, kini = Date.now()): Jam[] {
  const hari = (json as { data?: { cuaca?: unknown[][] }[] } | null)?.data?.[0]?.cuaca;
  if (!Array.isArray(hari)) return [];
  return (hari.flat() as Record<string, unknown>[])
    .filter((x) => Date.parse(teks(x.datetime)) > kini - 3 * 3_600_000 && typeof x.weather_desc === "string")
    .slice(0, 4)
    .map((x) => ({ jam: teks(x.local_datetime).slice(11, 16).replace(":", "."), tanggal: teks(x.local_datetime).slice(0, 10), cuaca: teks(x.weather_desc), suhu: Number(x.t), lembap: Number(x.hu), angin: ARAH[teks(x.wd_to)] ?? "", kecepatan: Number(x.ws) || 0 }));
}

/** Tautan pesan CAP untuk provinsi ini; hanya alamat resmi BMKG yang diterima. */
export function bacaRss(xml: string, provinsi = "Jawa Timur"): string[] {
  if (!aman(xml)) return [];
  const butir = (parser.parse(xml) as { rss?: { channel?: { item?: unknown } } }).rss?.channel?.item;
  return daftar(butir as Record<string, unknown> | Record<string, unknown>[] | undefined)
    .filter((x) => teks(x.title).includes(provinsi))
    .map((x) => teks(x.link))
    .filter((u) => /^https:\/\/www\.bmkg\.go\.id\/alerts\/nowcast\/id\/[A-Za-z0-9]+_alert\.xml$/.test(u));
}

/** null bila sudah lewat, bukan pesan sungguhan, atau tidak menyebut kecamatan sekitar. */
export function bacaPeringatan(xml: string, kini = Date.now()): Peringatan | null {
  if (!aman(xml)) return null;
  const a = (parser.parse(xml) as { alert?: Record<string, unknown> }).alert;
  const info = daftar(a?.info as Record<string, unknown> | Record<string, unknown>[] | undefined)[0];
  if (!a || !info || teks(a.status) !== "Actual") return null;
  const isi = teks(info.description);
  const kecamatan = SEKITAR.filter((k) => new RegExp(`\\b${k}\\b`, "i").test(isi));
  if (!kecamatan.length || !(Date.parse(teks(info.expires)) > kini)) return null;
  return { judul: teks(info.headline), isi, sampai: teks(info.expires), kecamatan };
}
