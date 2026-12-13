import { cekPeran } from "@/lib/auth/akses";
import { db } from "@/lib/db";
import { api, ok } from "@/lib/http";

export const dynamic = "force-dynamic";

/** Kode dan nama dusun untuk pilihan di formulir bantuan. */
export const GET = api(async (req) => {
  await cekPeran(req, ["R1", "R2", "R3", "R6"]);
  return ok({ dusun: await db.dusun.findMany({ select: { kode: true, nama: true }, orderBy: { nama: "asc" } }) });
});
