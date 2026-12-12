import { z } from "zod";
import { kontakDariToken } from "@/lib/domain";
import { db } from "@/lib/db";
import { api, bacaJson, ok } from "@/lib/http";
type Ctx = { params: Promise<{ token: string }> };
export const GET = api(async (_req, ctx: Ctx) => {
  const t = await kontakDariToken((await ctx.params).token);
  const daftar = await db.notifikasi.findMany({ where: { penerimaJenis: "KONTAK", penerimaId: t.kontakId }, orderBy: { dibuatPada: "desc" }, take: 100 });
  return ok({ daftar });
});
export const POST = api(async (req, ctx: Ctx) => {
  const t = await kontakDariToken((await ctx.params).token);
  const { id } = z.object({ id: z.string().min(1) }).parse(await bacaJson(req));
  await db.notifikasi.updateMany({ where: { id, penerimaJenis: "KONTAK", penerimaId: t.kontakId }, data: { dibacaPada: new Date() } });
  return ok({ ok: true });
});
