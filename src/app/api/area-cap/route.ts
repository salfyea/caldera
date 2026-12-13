import { api, ipDari, ok } from "@/lib/http";
import { dataCapTerbaru } from "@/lib/magma/area";
import { rateLimit } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

/** Data publik PVMBG, jadi tanpa sesi. Peramban tidak pernah memanggil MAGMA langsung. */
export const GET = api(async (req) => {
  rateLimit(`area-cap:${ipDari(req)}`, 120, 60);
  return ok(await dataCapTerbaru());
});
