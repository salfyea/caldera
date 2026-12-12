import { z } from "zod";
import { cekPeran } from "@/lib/auth/akses";
import { catatAudit } from "@/lib/audit";
import { api, bacaJson, ok } from "@/lib/http";
import { buatKejadian } from "@/lib/magma/kejadian";
import { kirimUji } from "@/lib/sms/proses";

const Req = z.object({ dusun: z.array(z.string().max(10)).min(1).max(100) });

/** PRA-04: kejadian EXERCISE berlabel UJI + SMS. Balasan YA dalam 5 menit = lulus. */
export const POST = api(async (req) => {
  const s = await cekPeran(req, ["R1", "R3"]);
  const { dusun } = Req.parse(await bacaJson(req));
  const r = await kirimUji(dusun, async () => {
    const { kejadian } = await buatKejadian({ sumber: "uji", teksResmi: "Ini pesan uji.", idSumber: `${Date.now()}-${Math.random()}`, status: "EXERCISE" });
    return kejadian;
  });
  await catatAudit({ siapa: s.id, tindakan: "SMS_UJI", objek: dusun.join(",").slice(0, 150) });
  return ok({ terkirim: r.terkirim });
});
