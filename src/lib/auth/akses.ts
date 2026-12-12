import "server-only";
import type { NextRequest } from "next/server";
import { GalatServer } from "../http";
import { bacaSesi, NAMA_COOKIE, type IsiSesi } from "./sesi";

/** SYS-01: dipanggil di awal setiap route dasbor. */
export async function cekPeran(req: NextRequest, diizinkan: string[]): Promise<IsiSesi> {
  const s = await bacaSesi(req.cookies.get(NAMA_COOKIE)?.value);
  if (!s) throw new GalatServer("TIDAK_LOGIN", "Silakan masuk dulu");
  if (!diizinkan.includes(s.peran)) throw new GalatServer("DILARANG", "Akun ini tidak boleh melakukan ini");
  return s;
}
