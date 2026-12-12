import { cekPeran } from "@/lib/auth/akses";
import { api, ok } from "@/lib/http";
import { statusLogin } from "@/lib/magma/client";
import { pemakaianHariIni } from "@/lib/magma/quota";

export const GET = api(async (req) => {
  await cekPeran(req, ["R1"]);
  return ok({ ...(await pemakaianHariIni()), login: await statusLogin(), modeData: process.env.MAGMA_OFFLINE_SNAPSHOT ? "ARSIP_LOKAL" : "MAGMA_LANGSUNG" });
});
