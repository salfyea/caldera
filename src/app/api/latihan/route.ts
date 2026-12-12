import { z } from "zod";
import { cekPeran } from "@/lib/auth/akses";
import { catatAudit } from "@/lib/audit";
import { api, bacaJson, ok } from "@/lib/http";
import { latihanAktif, mulaiLatihan, raporLatihan, selesaiLatihan } from "@/lib/latihan";

const Req = z.object({ aksi: z.enum(["mulai", "selesai"]) });

export const GET = api(async (req) => {
  await cekPeran(req, ["R1", "R2"]);
  const aktif = await latihanAktif();
  return ok({ aktif: aktif?.id ?? null, rapor: await raporLatihan() });
});

export const POST = api(async (req) => {
  const s = await cekPeran(req, ["R1", "R2"]);
  const { aksi } = Req.parse(await bacaJson(req));
  if (aksi === "mulai") {
    const r = await mulaiLatihan();
    await catatAudit({ siapa: s.id, tindakan: "LATIHAN_MULAI", objek: r.kejadian.kode });
    return ok({ terkirim: r.terkirim });
  }
  const k = await selesaiLatihan();
  await catatAudit({ siapa: s.id, tindakan: "LATIHAN_SELESAI", objek: k.kode });
  return ok({ terkirim: 0 });
});
