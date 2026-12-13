import { api, ipDari, ok } from "@/lib/http";
import { bacaKrb, urlKrb, urlKrbMalang, type ZonaKrb } from "@/lib/krbPeta";
import { bacaCache, simpanCache } from "@/lib/magma/cache";
import { rateLimit } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

const KUNCI = "krb/v3";
const SEGAR_DETIK = 24 * 3600;

type Isi = { zona: ZonaKrb[]; sumber: string };

/** Lapisan publik tanpa token. Disimpan sehari; kalau kedua sumber tidak bisa dihubungi, simpanan lama dipakai. */
export const GET = api(async (req) => {
  rateLimit(`peta-krb:${ipDari(req)}`, 120, 60);
  const simpanan = await bacaCache(KUNCI);
  const lama = simpanan?.data as Isi | undefined;
  if (lama && Date.now() - simpanan!.diambilPada.getTime() < SEGAR_DETIK * 1000) return ok(lama);
  const gunung = process.env.MAGMA_GUNUNG_DEMO || "Semeru";
  for (const [url, sumber] of [
    [urlKrbMalang(gunung), "Geoportal Kabupaten Malang, skala 1:25.000"],
    [urlKrb(gunung), "Badan Informasi Geospasial (Satu Peta)"],
  ]) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(12_000) });
      const zona = res.ok ? bacaKrb(await res.json()) : [];
      if (!zona.length) continue;
      await simpanCache(KUNCI, { zona, sumber }, SEGAR_DETIK);
      return ok({ zona, sumber });
    } catch {
      /* coba sumber berikutnya */
    }
  }
  return ok(lama ?? { zona: [], sumber: "" });
});
