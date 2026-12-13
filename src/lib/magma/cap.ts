import "server-only";
import { XMLParser, XMLValidator } from "fast-xml-parser";

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@",
  removeNSPrefix: true,
  trimValues: false,
  parseTagValue: false,
});

const daftar = <T>(x: T | T[] | undefined): T[] => x === undefined ? [] : Array.isArray(x) ? x : [x];
const teks = (x: unknown): string => typeof x === "string" ? x : "";
const xmlAman = (xml: string) => xml.length <= 1_000_000 && !/<!DOCTYPE|<!ENTITY/i.test(xml) && XMLValidator.validate(xml) === true;

export type EntriCap = { id: string; judul: string; url: string };

/** Hanya URL detail CAP di host resmi yang boleh diambil; mencegah feed menjadi sumber SSRF. */
function urlResmi(raw: unknown): string | null {
  const u = teks(raw);
  return /^https:\/\/vsi\.esdm\.go\.id\/data\/api\/public\/cap\/(?:ven\/[0-9a-f-]{36}|vona\/[A-Za-z0-9-]{1,80})$/.test(u) ? u : null;
}

export function bacaFeedCap(xml: string): EntriCap[] {
  if (!xmlAman(xml)) throw new Error("Feed CAP tidak valid");
  const akar = parser.parse(xml) as { feed?: { entry?: unknown } };
  return daftar(akar.feed?.entry as Record<string, unknown> | Record<string, unknown>[] | undefined)
    .map((e) => {
      const link = daftar(e.link as Record<string, unknown> | Record<string, unknown>[] | undefined)
        .find((x) => urlResmi(x["@href"]));
      const url = urlResmi(link?.["@href"]);
      return { id: teks(e.id), judul: teks(e.title), url: url ?? "" };
    })
    .filter((e) => e.id && e.url);
}

export function bacaPesanCap(xml: string, namaGunung: string) {
  if (!xmlAman(xml)) throw new Error("Pesan CAP tidak valid");
  const akar = parser.parse(xml) as { alert?: Record<string, unknown> };
  const a = akar.alert;
  if (!a || teks(a.status) !== "Actual") return null;
  const info = daftar(a.info as Record<string, unknown> | Record<string, unknown>[] | undefined)
    .find((i) => teks(i.language).toLowerCase().startsWith("id")) ?? daftar(a.info as Record<string, unknown> | Record<string, unknown>[] | undefined)[0];
  if (!info) return null;
  const area = daftar(info.area as Record<string, unknown> | Record<string, unknown>[] | undefined)[0];
  const nama = namaGunung.trim().toLowerCase();
  const areaNama = teks(area?.areaDesc).split(" (")[0].trim().toLowerCase();
  if (areaNama !== nama) return null;
  const instruksi = teks(info.instruction);
  const id = teks(a.identifier);
  if (!id || !instruksi.trim()) return null;
  return { id, teksResmi: instruksi, tanggal: teks(a.sent), tautanSumber: teks(info.web) };
}

export async function ambilCap(url: string): Promise<string> {
  if (!urlResmi(url) && url !== "https://vsi.esdm.go.id/data/api/public/cap/feed") throw new Error("URL CAP tidak valid");
  const res = await fetch(url, { signal: AbortSignal.timeout(10_000), headers: { Accept: "application/xml, application/atom+xml" } });
  if (!res.ok) throw new Error(`CAP ${res.status}`);
  const panjang = Number(res.headers.get("content-length") ?? 0);
  if (panjang > 1_000_000) throw new Error("Pesan CAP terlalu besar");
  const body = await res.text();
  if (body.length > 1_000_000) throw new Error("Pesan CAP terlalu besar");
  return body;
}

export type AreaCap = {
  terbit: string;
  polygon: [number, number][][];
  lingkaran: { lat: number; lng: number; km: number }[];
  /** Parameter `alert_level` persis seperti di pesan, mis. "Level III (Siaga)". Kosong bila pesan tidak membawanya. */
  level: string;
};

const titikSah = ([lat, lng]: number[]) => Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180;

/** Bentuk area dari pesan CAP resmi, apa adanya. null bila bukan untuk gunung itu atau tidak membawa bentuk. */
export function bacaAreaCap(xml: string, namaGunung: string): AreaCap | null {
  if (!xmlAman(xml)) throw new Error("Pesan CAP tidak valid");
  const a = (parser.parse(xml) as { alert?: Record<string, unknown> }).alert;
  if (!a || teks(a.status) !== "Actual") return null;
  const nama = namaGunung.trim().toLowerCase();
  const polygon: AreaCap["polygon"] = [];
  const lingkaran: AreaCap["lingkaran"] = [];
  let level = "";
  for (const info of daftar(a.info as Record<string, unknown> | Record<string, unknown>[] | undefined).slice(0, 1)) {
    const isian = daftar(info.parameter as Record<string, unknown> | Record<string, unknown>[] | undefined);
    for (const area of daftar(info.area as Record<string, unknown> | Record<string, unknown>[] | undefined)) {
      if (teks(area.areaDesc).split(" (")[0].trim().toLowerCase() !== nama) continue;
      // CAP 1.2: polygon "lat,lon lat,lon ...", circle "lat,lon radius_km".
      for (const p of daftar(area.polygon as string | string[] | undefined)) {
        const titik = teks(p).trim().split(/\s+/).map((s) => s.split(",").map(Number));
        if (titik.length >= 4 && titik.every(titikSah)) polygon.push(titik.map(([lat, lng]) => [lat, lng]));
      }
      for (const c of daftar(area.circle as string | string[] | undefined)) {
        const [pusat, radius] = teks(c).trim().split(/\s+/);
        const [lat, lng] = (pusat ?? "").split(",").map(Number);
        const km = Number(radius);
        if (titikSah([lat, lng]) && km > 0 && km <= 500) lingkaran.push({ lat, lng, km });
      }
      level = teks(isian.find((x) => teks(x.valueName) === "alert_level")?.value);
    }
  }
  return polygon.length || lingkaran.length ? { terbit: teks(a.sent), polygon, lingkaran, level } : null;
}
