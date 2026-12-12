import { db } from "@/lib/db";
import { api, GalatServer, ipDari, ok } from "@/lib/http";
import { rateLimit } from "@/lib/rateLimit";
export const GET = api(async (req, ctx: { params: Promise<{ kodeDusun: string }> }) => {
  rateLimit(`warga-notif:${ipDari(req)}`, 60, 60);
  const { kodeDusun } = await ctx.params;
  const d = await db.dusun.findUnique({ where: { kode: kodeDusun } });
  if (!d) throw new GalatServer("TIDAK_ADA", "Dusun tidak ada");
  const daftar = await db.notifikasi.findMany({ where: { penerimaJenis: "DUSUN", penerimaId: d.kode }, orderBy: { dibuatPada: "desc" }, take: 50 });
  return ok({ daftar });
});
