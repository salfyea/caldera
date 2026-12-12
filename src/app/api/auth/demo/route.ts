import { z } from "zod";
import { AKUN_DEMO, DUSUN_DEMO, loginDemoAktif, PERAN_DEMO } from "@/lib/auth/demo";
import { buatSesi, NAMA_COOKIE, opsiCookieSesi } from "@/lib/auth/sesi";
import { buatUndangan } from "@/lib/auth/undangan";
import { catatAudit } from "@/lib/audit";
import { db } from "@/lib/db";
import { api, bacaJson, GalatServer, ipDari, ok } from "@/lib/http";
import { rateLimit } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

const Req = z.object({ peran: z.enum(PERAN_DEMO) });
const BELUM_SEED = "Akun demo belum ada. Jalankan npm run seed dulu.";

export const GET = api(async () => ok({ aktif: loginDemoAktif(), dusun: DUSUN_DEMO }));

/** Masuk sekali klik sebagai akun sintetis. R4 mendapat tautan undangan, bukan sesi dasbor. */
export const POST = api(async (req) => {
  if (!loginDemoAktif()) throw new GalatServer("TIDAK_ADA", "Masuk demo tidak aktif");
  rateLimit(`login-demo:${ipDari(req)}`, 20, 60);
  const { peran } = Req.parse(await bacaJson(req));

  if (peran === "R4") {
    const kontak = await db.kontak.findFirst({ where: { dusunKode: DUSUN_DEMO, peran: "R4" } });
    if (!kontak) throw new GalatServer("TIDAK_ADA", BELUM_SEED);
    const token = await buatUndangan(kontak.id);
    await catatAudit({ siapa: "demo", tindakan: "LOGIN_DEMO", objek: "R4" });
    return ok({ tujuan: `/k/${token}` });
  }

  const akun = await db.akun.findUnique({ where: { email: AKUN_DEMO[peran] } });
  if (!akun || akun.peran !== peran) throw new GalatServer("TIDAK_ADA", BELUM_SEED);
  const res = ok({ peran });
  res.cookies.set(NAMA_COOKIE, await buatSesi({ id: akun.id, peran: akun.peran, nama: akun.nama }), opsiCookieSesi());
  await catatAudit({ siapa: akun.id, tindakan: "LOGIN_DEMO", objek: peran });
  return res;
});
