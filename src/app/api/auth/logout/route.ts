import { NAMA_COOKIE } from "@/lib/auth/sesi";
import { api, ok } from "@/lib/http";

export const POST = api(async () => {
  const res = ok({ ok: true });
  res.cookies.set(NAMA_COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
  return res;
});
