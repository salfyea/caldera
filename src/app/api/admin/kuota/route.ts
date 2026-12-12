import { cekPeran } from "@/lib/auth/akses";
import { api, ok } from "@/lib/http";
import { statusLogin } from "@/lib/magma/client";
import { pemakaianHariIni } from "@/lib/magma/quota";

export const GET = api(async (req) => {
  await cekPeran(req, ["R1"]);
  return ok({ ...(await pemakaianHariIni()), login: await statusLogin() });
});
