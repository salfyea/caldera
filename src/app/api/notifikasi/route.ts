import { z } from "zod";
import { cekPeran } from "@/lib/auth/akses";
import { db } from "@/lib/db";
import { api, bacaJson, ok } from "@/lib/http";
export const GET = api(async (req) => {
  const s = await cekPeran(req, ["R1", "R2", "R3", "R6"]);
  const daftar = await db.notifikasi.findMany({ where: { penerimaJenis: "AKUN", penerimaId: s.id }, orderBy: { dibuatPada: "desc" }, take: 100 });
  return ok({ daftar });
});
export const POST = api(async (req) => {
  const s = await cekPeran(req, ["R1", "R2", "R3", "R6"]);
  const { id } = z.object({ id: z.string().min(1) }).parse(await bacaJson(req));
  await db.notifikasi.updateMany({ where: { id, penerimaJenis: "AKUN", penerimaId: s.id }, data: { dibacaPada: new Date() } });
  return ok({ ok: true });
});
