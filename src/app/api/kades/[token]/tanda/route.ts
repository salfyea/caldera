import { z } from "zod";
import { catatAudit } from "@/lib/audit";
import { db } from "@/lib/db";
import { kontakDariToken, tandaDusun } from "@/lib/domain";
import { api, bacaJson, GalatServer, ipDari, ok } from "@/lib/http";
import { rateLimit } from "@/lib/rateLimit";
import { catatTanda } from "@/lib/sms/proses";

const Req = z.object({ kejadianId: z.string().max(40), jenis: z.enum(["DITERIMA", "DIUMUMKAN"]) });

export const POST = api(async (req, ctx: { params: Promise<{ token: string }> }) => {
  rateLimit(`kades:${ipDari(req)}`, 60, 60);
  const { token } = await ctx.params;
  const t = await kontakDariToken(token);
  if (t.peran !== "R4" && t.peran !== "R5") throw new GalatServer("DILARANG", "Peran tidak boleh memberi tanda");
  const { kejadianId, jenis } = Req.parse(await bacaJson(req));
  const k = await db.kejadian.findUnique({ where: { id: kejadianId } });
  if (!k || k.status === "EXERCISE") throw new GalatServer("TIDAK_ADA", "Kejadian tidak ada");
  await catatTanda(kejadianId, t.dusunKode, t.kontakId, jenis, "WEB");
  await catatAudit({ siapa: `kontak:${t.kontakId}`, tindakan: `TANDA_${jenis}`, objek: `${kejadianId}/${t.dusunKode}` });
  return ok({ ok: true, tandaSaya: await tandaDusun(kejadianId, t.dusunKode) });
});
