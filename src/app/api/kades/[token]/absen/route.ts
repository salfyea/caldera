import { daftarAbsen } from "@/lib/absen";
import { kontakDariToken } from "@/lib/domain";
import { api, ipDari, ok } from "@/lib/http";
import { rateLimit } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

/** Kepala dusun hanya melihat warga dusunnya sendiri. */
export const GET = api(async (req, ctx: { params: Promise<{ token: string }> }) => {
  rateLimit(`absen:${ipDari(req)}`, 60, 60);
  const t = await kontakDariToken((await ctx.params).token);
  return ok(await daftarAbsen(t.dusunKode));
});
