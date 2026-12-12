import { cekPeran } from "@/lib/auth/akses";
import { db } from "@/lib/db";
import { api, ok } from "@/lib/http";

export const GET = api(async (req) => {
  await cekPeran(req, ["R1", "R2"]);
  const daftar = await db.kejadian.findMany({ orderBy: { dibuatPada: "desc" }, take: 50 });
  return ok({ kejadian: daftar.map((k) => ({ id: k.id, kode: k.kode, status: k.status, dibuatPada: k.dibuatPada.toISOString() })) });
});
