import { z } from "zod";
import { cocokSandi } from "@/lib/auth/sandi";
import { buatSesi, NAMA_COOKIE, UMUR_SESI_DETIK } from "@/lib/auth/sesi";
import { catatAudit } from "@/lib/audit";
import { db } from "@/lib/db";
import { api, bacaJson, GalatServer, ipDari, ok } from "@/lib/http";
import { rateLimit } from "@/lib/rateLimit";

const Req = z.object({ email: z.string().email().max(120), sandi: z.string().min(1).max(200) });

export const POST = api(async (req) => {
  const { email, sandi } = Req.parse(await bacaJson(req));
  rateLimit(`login:${ipDari(req)}:${email.toLowerCase()}`, 5, 60);
  const akun = await db.akun.findUnique({ where: { email: email.toLowerCase() } });
  const benar = akun ? await cocokSandi(akun.hashSandi, sandi) : false;
  if (!akun || !benar || akun.peran === "R4" || akun.peran === "R5" || akun.peran === "R8") {
    throw new GalatServer("TIDAK_LOGIN", "Email atau sandi salah");
  }
  const res = ok({ akun: { id: akun.id, peran: akun.peran, nama: akun.nama } });
  res.cookies.set(NAMA_COOKIE, await buatSesi({ id: akun.id, peran: akun.peran, nama: akun.nama }), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: UMUR_SESI_DETIK,
  });
  await catatAudit({ siapa: akun.id, tindakan: "LOGIN", objek: akun.peran });
  return res;
});
