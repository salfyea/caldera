import { z } from "zod";
import { catatAudit } from "@/lib/audit";
import { db } from "@/lib/db";
import { kontakDariToken } from "@/lib/domain";
import { api, bacaJson, GalatServer, ipDari, ok } from "@/lib/http";
import { rateLimit } from "@/lib/rateLimit";

const Req = z.object({ kejadianId: z.string().max(40), jumlahRumah: z.number().int().min(0) });

export const POST = api(async (req, ctx: { params: Promise<{ token: string }> }) => {
  rateLimit(`kades:${ipDari(req)}`, 60, 60);
  const { token } = await ctx.params;
  const t = await kontakDariToken(token);
  const { kejadianId, jumlahRumah } = Req.parse(await bacaJson(req));
  const dusun = await db.dusun.findUniqueOrThrow({ where: { kode: t.dusunKode } });
  if (jumlahRumah > dusun.jumlahRumah) throw new GalatServer("VALIDASI", "jumlah melebihi jumlah rumah", "jumlahRumah");
  if (!(await db.kejadian.findUnique({ where: { id: kejadianId } }))) throw new GalatServer("TIDAK_ADA", "Kejadian tidak ada");
  await db.isianManual.create({ data: { kejadianId, dusunKode: t.dusunKode, jumlahRumah } });
  await catatAudit({ siapa: `kontak:${t.kontakId}`, tindakan: "ISIAN_MANUAL", objek: `${kejadianId}/${t.dusunKode}` });
  return ok({ ok: true });
});
