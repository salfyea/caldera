import { db } from "@/lib/db";
import { api, bacaJson, GalatServer, ipDari, ok } from "@/lib/http";
import { simpanPush } from "@/lib/notifikasi/push";
import { rateLimit } from "@/lib/rateLimit";
export const POST = api(async (req, ctx: { params: Promise<{ kodeDusun: string }> }) => {
  rateLimit(`warga-push:${ipDari(req)}`, 10, 60);
  const { kodeDusun } = await ctx.params;
  const d = await db.dusun.findUnique({ where: { kode: kodeDusun } });
  if (!d) throw new GalatServer("TIDAK_ADA", "Dusun tidak ada");
  await simpanPush("DUSUN", d.kode, await bacaJson(req));
  return ok({ ok: true });
});
