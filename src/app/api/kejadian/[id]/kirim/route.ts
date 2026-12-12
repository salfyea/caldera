import { z } from "zod";
import { cekPeran } from "@/lib/auth/akses";
import { catatAudit } from "@/lib/audit";
import { api, bacaJson, ok } from "@/lib/http";
import { kirimKejadian } from "@/lib/sms/proses";

const Req = z.object({ dusun: z.array(z.string().max(10)).max(100).optional() });

export const POST = api(async (req, ctx: { params: Promise<{ id: string }> }) => {
  const s = await cekPeran(req, ["R1", "R2"]);
  const { id } = await ctx.params;
  const { dusun } = Req.parse(await bacaJson(req).catch(() => ({})));
  const terjadwal = await kirimKejadian(id, dusun);
  await catatAudit({ siapa: s.id, tindakan: "KIRIM_SMS_KEJADIAN", objek: id });
  return ok({ terjadwal });
});
