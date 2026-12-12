import { catatAudit } from "@/lib/audit";
import { db } from "@/lib/db";
import { dasarUrl, kontakDariToken } from "@/lib/domain";
import { konfirmasiDropping } from "@/lib/dropping";
import { api, bacaJson, GalatServer, ipDari, ok } from "@/lib/http";
import { rateLimit } from "@/lib/rateLimit";

/** Alias untuk R4 (PRD B5): konfirmasi lewat token kepala dusun. Hanya dropping untuk dusunnya. */
export const POST = api(async (req, ctx: { params: Promise<{ token: string; id: string }> }) => {
  rateLimit(`kades:${ipDari(req)}`, 60, 60);
  const { token, id } = await ctx.params;
  const t = await kontakDariToken(token);
  if (t.peran !== "R4") throw new GalatServer("DILARANG", "Hanya kepala dusun yang boleh mengonfirmasi");
  const d = await db.dropping.findUnique({ where: { id } });
  if (!d || d.dusunKode !== t.dusunKode) throw new GalatServer("TIDAK_ADA", "Bantuan tidak ada");
  const teks = await konfirmasiDropping(id, await bacaJson(req), dasarUrl());
  await catatAudit({ siapa: `kontak:${t.kontakId}`, tindakan: "KONFIRMASI_BANTUAN", objek: id });
  return ok({ ok: true, teksBagikanWa: teks });
});
