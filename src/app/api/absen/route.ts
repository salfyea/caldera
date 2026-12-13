import { daftarAbsen } from "@/lib/absen";
import { cekPeran } from "@/lib/auth/akses";
import { db } from "@/lib/db";
import { api, ok } from "@/lib/http";

export const dynamic = "force-dynamic";

export const GET = api(async (req) => {
  await cekPeran(req, ["R1", "R2", "R3"]);
  return ok(await daftarAbsen());
});

/** Petugas menutup permintaan tolong setelah warga ditangani. */
export const DELETE = api(async (req) => {
  await cekPeran(req, ["R1", "R2", "R3"]);
  await db.darurat.deleteMany({ where: { wargaId: req.nextUrl.searchParams.get("id") ?? "" } });
  return ok({ ok: true });
});
