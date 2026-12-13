import "server-only";
import { after } from "next/server";
import { prosesEskalasi } from "./eskalasi";
import { prosesPengiriman } from "./notifikasi/kirim";

let terakhir = 0;
const catat = (bagian: string) => (e: unknown) => console.error(`[detak] ${bagian}:`, e instanceof Error ? e.message : "galat");

/**
 * Di Vercel tidak ada worker yang hidup terus. Permintaan Peta Diam (diulang dasbor tiap 10 detik selama dipakai)
 * menjalankan eskalasi dan antrean notifikasi, paling sering tiap 30 detik. Di tempat lain tidak berbuat apa-apa.
 */
export function detakTanpaWorker() {
  if (!process.env.VERCEL || Date.now() - terakhir < 30_000) return;
  terakhir = Date.now();
  after(async () => {
    await prosesEskalasi().catch(catat("eskalasi"));
    await prosesPengiriman().catch(catat("notifikasi"));
  });
}
