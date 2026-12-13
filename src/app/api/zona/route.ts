import { z } from "zod";
import { api, bacaJson, ipDari, ok } from "@/lib/http";
import { ambilLabelKrb } from "@/lib/magma/lokasi";
import { rateLimit } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

const Titik = z.object({ lat: z.number().min(-11.5).max(6.5), lng: z.number().min(94).max(141.5) });

/**
 * Teks zona MAGMA (my-location) untuk posisi pengguna. POST supaya koordinat tidak ikut di alamat,
 * dan tidak disimpan di mana pun. null = tidak ada data zona, bukan berarti aman.
 */
export const POST = api(async (req) => {
  rateLimit(`zona:${ipDari(req)}`, 10, 60);
  const { lat, lng } = Titik.parse(await bacaJson(req));
  return ok({ teks: await ambilLabelKrb(+lat.toFixed(4), +lng.toFixed(4)) });
});
