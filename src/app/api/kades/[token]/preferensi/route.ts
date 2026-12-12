import { z } from "zod";
import { kontakDariToken } from "@/lib/domain";
import { db } from "@/lib/db";
import { api, bacaJson, ok } from "@/lib/http";
const Body = z.object({ email: z.union([z.email(), z.literal("")]).optional(), waOptIn: z.boolean().optional() });
export const GET = api(async (_req, ctx: { params: Promise<{ token: string }> }) => {
  const t = await kontakDariToken((await ctx.params).token);
  const c = await db.kontak.findUniqueOrThrow({ where: { id: t.kontakId } });
  return ok({ email: c.email || "", waOptIn: c.waOptIn });
});
export const PATCH = api(async (req, ctx: { params: Promise<{ token: string }> }) => {
  const t = await kontakDariToken((await ctx.params).token);
  const b = Body.parse(await bacaJson(req));
  const c = await db.kontak.update({ where: { id: t.kontakId }, data: { ...(b.email !== undefined ? { email: b.email || null } : {}), ...(b.waOptIn !== undefined ? { waOptIn: b.waOptIn } : {}) } });
  return ok({ email: c.email || "", waOptIn: c.waOptIn });
});
