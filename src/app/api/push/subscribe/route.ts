import { cekPeran } from "@/lib/auth/akses";
import { api, bacaJson, ok } from "@/lib/http";
import { simpanPush } from "@/lib/notifikasi/push";
export const POST = api(async (req) => {
  const s = await cekPeran(req, ["R1", "R2", "R3", "R6"]);
  await simpanPush("AKUN", s.id, await bacaJson(req));
  return ok({ ok: true });
});
