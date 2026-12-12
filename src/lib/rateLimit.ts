import "server-only";
import { GalatServer } from "./http";

const jendela = new Map<string, number[]>();

/** Jendela geser di memori. Lempar TERLALU_SERING bila lewat batas. */
export function rateLimit(kunci: string, batas: number, detik = 60) {
  const sekarang = Date.now();
  const mulai = sekarang - detik * 1000;
  const daftar = (jendela.get(kunci) ?? []).filter((t) => t > mulai);
  if (daftar.length >= batas) {
    jendela.set(kunci, daftar);
    throw new GalatServer("TERLALU_SERING", "Terlalu sering. Coba lagi sebentar.", undefined, detik);
  }
  daftar.push(sekarang);
  jendela.set(kunci, daftar);
  if (jendela.size > 5000) for (const [k, v] of jendela) if (!v.some((t) => t > mulai)) jendela.delete(k);
}

export function resetRateLimit() {
  jendela.clear();
}
