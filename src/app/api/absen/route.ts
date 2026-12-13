import { daftarAbsen } from "@/lib/absen";
import { cekPeran } from "@/lib/auth/akses";
import { api, ok } from "@/lib/http";

export const dynamic = "force-dynamic";

export const GET = api(async (req) => {
  await cekPeran(req, ["R1", "R2", "R3"]);
  return ok(await daftarAbsen());
});
