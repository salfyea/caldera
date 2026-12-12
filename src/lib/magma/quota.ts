import "server-only";
import { db } from "../db";

// Rem kuota (SAAT-02). Reset harian pukul 07.00 WIB = 00.00 UTC.
export const BATAS = () => ({
  menit: Number(process.env.QUOTA_MAX_PER_MIN ?? 50),
  hari: Number(process.env.QUOTA_MAX_PER_DAY ?? 4500),
  lunakPersen: Number(process.env.QUOTA_SOFT_STOP_PCT ?? 80),
});

export class KuotaHabis extends Error {}

/** Kunci hari kuota: tanggal yang dimulai 07.00 WIB. */
export function tanggalKuota(d = new Date()): string {
  return d.toISOString().slice(0, 10); // 07.00 WIB = 00.00 UTC, jadi tanggal UTC
}

/** Catat satu panggilan bertoken; lempar KuotaHabis bila melewati rem. */
export async function pakaiKuota(penting: boolean, sekarang = new Date()): Promise<void> {
  const b = BATAS();
  const tgl = tanggalKuota(sekarang);
  const menitKey = sekarang.toISOString().slice(0, 16);
  const baris = await db.kuotaHarian.findUnique({ where: { tanggal: tgl } });
  const perMenit = (baris?.perMenit ?? {}) as Record<string, number>;
  const jumlah = baris?.jumlah ?? 0;
  if ((perMenit[menitKey] ?? 0) >= b.menit) throw new KuotaHabis("batas per menit");
  if (jumlah >= b.hari) throw new KuotaHabis("batas harian");
  if (!penting && jumlah >= (b.hari * b.lunakPersen) / 100) throw new KuotaHabis("di atas batas lunak, hanya panggilan penting");
  const bersih: Record<string, number> = {};
  for (const [k, v] of Object.entries(perMenit)) if (k >= menitKey.slice(0, 13)) bersih[k] = v;
  bersih[menitKey] = (bersih[menitKey] ?? 0) + 1;
  await db.kuotaHarian.upsert({ where: { tanggal: tgl }, create: { tanggal: tgl, jumlah: 1, perMenit: bersih }, update: { jumlah: jumlah + 1, perMenit: bersih } });
}

export async function pemakaianHariIni() {
  const r = await db.kuotaHarian.findUnique({ where: { tanggal: tanggalKuota() } });
  return { jumlah: r?.jumlah ?? 0, batas: BATAS().hari };
}
