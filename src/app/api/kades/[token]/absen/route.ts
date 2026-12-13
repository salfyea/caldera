import { daftarAbsen } from "@/lib/absen";
import { kontakDariToken } from "@/lib/domain";
import { db } from "@/lib/db";
import { api, ipDari, ok } from "@/lib/http";
import { rateLimit } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

/** Kepala dusun hanya melihat warga dusunnya sendiri. */
export const GET = api(async (req, ctx: { params: Promise<{ token: string }> }) => {
  rateLimit(`absen:${ipDari(req)}`, 60, 60);
  const t = await kontakDariToken((await ctx.params).token);
  return ok(await daftarAbsen(t.dusunKode));
});

export const DELETE = api(async (req, ctx: { params: Promise<{ token: string }> }) => {
  rateLimit(`absen:${ipDari(req)}`, 60, 60);
  const t = await kontakDariToken((await ctx.params).token);
  const w = await db.warga.findFirst({ where: { id: req.nextUrl.searchParams.get("id") ?? "", dusunKode: t.dusunKode } });
  if (w) await db.darurat.deleteMany({ where: { wargaId: w.id } });
  return ok({ ok: true });
});
