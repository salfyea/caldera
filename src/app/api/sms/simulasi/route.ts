import { cekPeran } from "@/lib/auth/akses";
import { db } from "@/lib/db";
import { api, ok } from "@/lib/http";

/** Kotak masuk SMS simulasi (hanya terisi saat SMS_MODE=simulasi). */
export const GET = api(async (req) => {
  await cekPeran(req, ["R1", "R2", "R3"]);
  const kejadianId = req.nextUrl.searchParams.get("kejadianId") ?? undefined;
  const baris = await db.lini.findMany({ where: { jenis: "SMS_SIMULASI", ...(kejadianId ? { kejadianId } : {}) }, orderBy: { waktu: "desc" }, take: 60 });
  return ok({
    mode: process.env.SMS_MODE ?? "simulasi",
    sms: baris.map((l) => {
      const [ke, ...sisa] = (l.keterangan ?? "").split(" | ");
      return { waktu: l.waktu.toISOString(), dusunKode: l.dusunKode, ke, teks: sisa.join(" | ") };
    }),
  });
});
