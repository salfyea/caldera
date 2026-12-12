import { cekPeran } from "@/lib/auth/akses";
import { catatAudit } from "@/lib/audit";
import { dasarUrl } from "@/lib/domain";
import { konfirmasiDropping } from "@/lib/dropping";
import { api, bacaJson, ok } from "@/lib/http";

export const POST = api(async (req, ctx: { params: Promise<{ id: string }> }) => {
  const s = await cekPeran(req, ["R1", "R3"]);
  const { id } = await ctx.params;
  const teks = await konfirmasiDropping(id, await bacaJson(req), dasarUrl());
  await catatAudit({ siapa: s.id, tindakan: "KONFIRMASI_BANTUAN", objek: id });
  return ok({ ok: true, teksBagikanWa: teks });
});
