import { api, ipDari, ok } from "@/lib/http";
import { bacaKrb, urlKrb, type ZonaKrb } from "@/lib/krbPeta";
import { bacaCache, simpanCache } from "@/lib/magma/cache";
import { rateLimit } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

const KUNCI = "big/krb-v2";
const SEGAR_DETIK = 24 * 3600;

/** Lapisan publik BIG, tanpa token. Disimpan sehari; kalau BIG tidak bisa dihubungi, simpanan lama dipakai. */
export const GET = api(async (req) => {
  rateLimit(`peta-krb:${ipDari(req)}`, 120, 60);
  const simpanan = await bacaCache(KUNCI);
  const lama = simpanan?.data as ZonaKrb[] | undefined;
  if (lama && Date.now() - simpanan!.diambilPada.getTime() < SEGAR_DETIK * 1000) return ok({ zona: lama });
  try {
    const res = await fetch(urlKrb(process.env.MAGMA_GUNUNG_DEMO || "Semeru"), { signal: AbortSignal.timeout(15_000) });
    const zona = res.ok ? bacaKrb(await res.json()) : [];
    if (!zona.length) return ok({ zona: lama ?? [] });
    await simpanCache(KUNCI, zona, SEGAR_DETIK);
    return ok({ zona });
  } catch {
    return ok({ zona: lama ?? [] });
  }
});
