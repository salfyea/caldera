import { z } from "zod";
import { db } from "@/lib/db";
import { kontakDariToken } from "@/lib/domain";
import { api, bacaJson, ipDari, ok } from "@/lib/http";
import { rateLimit } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

const Titik = z.object({ lat: z.number().min(-11.5).max(6.5), lng: z.number().min(94).max(141.5) });
type Ctx = { params: Promise<{ token: string }> };

/** Petugas sengaja membagikan posisinya ke warga terdaftar; berlaku 30 menit. */
export const POST = api(async (req, ctx: Ctx) => {
  rateLimit(`posisi:${ipDari(req)}`, 30, 60);
  const t = await kontakDariToken((await ctx.params).token);
  const data = { ...Titik.parse(await bacaJson(req)), dusunKode: t.dusunKode, waktu: new Date() };
  await db.posisiPetugas.upsert({ where: { kontakId: t.kontakId }, create: { kontakId: t.kontakId, ...data }, update: data });
  return ok({ ok: true });
});

export const DELETE = api(async (req, ctx: Ctx) => {
  const t = await kontakDariToken((await ctx.params).token);
  await db.posisiPetugas.deleteMany({ where: { kontakId: t.kontakId } });
  return ok({ ok: true });
});
