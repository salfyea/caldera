import { cekPeran } from "@/lib/auth/akses";
import { api, ok } from "@/lib/http";

export const GET = api(async (req) => {
  const s = await cekPeran(req, ["R1", "R2", "R3", "R6"]);
  return ok({ id: s.id, peran: s.peran, nama: s.nama });
});
