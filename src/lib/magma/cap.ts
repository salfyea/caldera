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
