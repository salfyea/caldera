import { z } from "zod";
import { cekPeran } from "@/lib/auth/akses";
import { buatUndangan } from "@/lib/auth/undangan";
import { catatAudit } from "@/lib/audit";
import { db } from "@/lib/db";
import { api, bacaJson, GalatServer, ok } from "@/lib/http";

const Req = z.object({ kontakId: z.string().max(40) });

/** PRA-02: tautan undangan 7 hari. Token mentah hanya muncul sekali di jawaban ini. */
export const POST = api(async (req) => {
  const s = await cekPeran(req, ["R1", "R3"]);
  const { kontakId } = Req.parse(await bacaJson(req));
  if (!(await db.kontak.findUnique({ where: { id: kontakId } }))) throw new GalatServer("TIDAK_ADA", "Kontak tidak ada");
  const token = await buatUndangan(kontakId);
  await catatAudit({ siapa: s.id, tindakan: "BUAT_UNDANGAN", objek: kontakId });
  const base = (process.env.PUBLIC_BASE_URL ?? "http://localhost:3000").replace(/\/$/, "");
  return ok({ tautan: `${base}/k/${token}`, berlakuHari: 7 });
});
