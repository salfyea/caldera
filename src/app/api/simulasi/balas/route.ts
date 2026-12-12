import { z } from "zod";
import { cekPeran } from "@/lib/auth/akses";
import { catatAudit } from "@/lib/audit";
import { db } from "@/lib/db";
import { api, bacaJson, GalatServer, ok } from "@/lib/http";
import { prosesBalasan } from "@/lib/sms/proses";

const Req = z.object({
  kejadianId: z.string().max(40),
  dusunKode: z.string().max(10),
  peran: z.enum(["R4", "R5"]).default("R4"),
  jenis: z.enum(["YA", "SUDAH"]),
});

/** Demo tanpa HP: seolah kepala dusun membalas SMS. Hanya saat SMS_MODE=simulasi; lewat jalur yang sama dengan webhook. */
export const POST = api(async (req) => {
  const s = await cekPeran(req, ["R1", "R2"]);
  if ((process.env.SMS_MODE ?? "simulasi") === "gateway") throw new GalatServer("DILARANG", "Balasan simulasi dimatikan saat SMS asli aktif");
  const b = Req.parse(await bacaJson(req));
  const k = await db.kejadian.findUnique({ where: { id: b.kejadianId } });
  const kontak = await db.kontak.findFirst({ where: { dusunKode: b.dusunKode, peran: b.peran } });
  if (!k || !kontak) throw new GalatServer("TIDAK_ADA", "Kejadian atau kontak tidak ada");
  await prosesBalasan({ sender: kontak.nomor, message: `${b.jenis} ${k.kode}` });
  await catatAudit({ siapa: s.id, tindakan: "BALAS_SIMULASI", objek: `${b.kejadianId}/${b.dusunKode}/${b.jenis}` });
  return ok({ ok: true });
});
