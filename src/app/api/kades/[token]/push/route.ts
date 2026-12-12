import { kontakDariToken } from "@/lib/domain";
import { api, bacaJson, ok } from "@/lib/http";
import { simpanPush } from "@/lib/notifikasi/push";
export const POST = api(async (req, ctx: { params: Promise<{ token: string }> }) => {
  const t = await kontakDariToken((await ctx.params).token);
  await simpanPush("KONTAK", t.kontakId, await bacaJson(req));
  return ok({ ok: true });
});
