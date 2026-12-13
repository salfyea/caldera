import { ADM4_BAWAAN, bacaPeringatan, bacaPrakiraan, bacaRss, RSS_PERINGATAN, type Jam, type Peringatan } from "@/lib/bmkg";
import { api, ipDari, ok } from "@/lib/http";
import { bacaCache, simpanCache } from "@/lib/magma/cache";
import { rateLimit } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

const KUNCI = "bmkg/cuaca-v2";
const SEGAR_DETIK = 20 * 60;
type Isi = { prakiraan: Jam[]; peringatan: Peringatan[] | null };

const teks = async (url: string) => {
  const r = await fetch(url, { signal: AbortSignal.timeout(10_000), headers: { "User-Agent": "CALDERA/1.0" } });
  if (!r.ok) throw new Error(`BMKG ${r.status}`);
  return r.text();
};

/** Data publik BMKG lewat server, disimpan 20 menit supaya jauh di bawah batas permintaan BMKG. */
export const GET = api(async (req) => {
  rateLimit(`cuaca:${ipDari(req)}`, 120, 60);
  const simpanan = await bacaCache(KUNCI);
  if (simpanan && Date.now() - simpanan.diambilPada.getTime() < SEGAR_DETIK * 1000) return ok(simpanan.data as Isi);
  const adm4 = /^\d{2}\.\d{2}\.\d{2}\.\d{4}$/.test(process.env.BMKG_ADM4 ?? "") ? process.env.BMKG_ADM4! : ADM4_BAWAAN;
  const prakiraan = await teks(`https://api.bmkg.go.id/publik/prakiraan-cuaca?adm4=${adm4}`)
    .then((t) => bacaPrakiraan(JSON.parse(t)))
    .catch(() => [] as Jam[]);
  // null = belum bisa diperiksa; berbeda dengan daftar kosong.
  const peringatan = await teks(RSS_PERINGATAN)
    .then(async (rss) => (await Promise.all(bacaRss(rss).slice(0, 8).map(async (u) => bacaPeringatan(await teks(u))))).filter((x): x is Peringatan => !!x))
    .catch(() => null);
  const isi: Isi = { prakiraan, peringatan };
  if (prakiraan.length && peringatan) await simpanCache(KUNCI, isi, SEGAR_DETIK);
  return ok(isi);
});
