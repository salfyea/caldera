import "server-only";
import { db } from "./db";
import { eskalasiSms } from "./sms/proses";
import { catatAudit } from "./audit";

const menit = (n: string | undefined, d: number) => Number(n ?? d);

/**
 * SAAT-12. Tahap 2 (cadangan) setelah ESKALASI_MENIT_CADANGAN, tahap 3 (BPBD) setelah ESKALASI_MENIT_BPBD,
 * dihitung dari SMS pertama ke dusun. Idempoten: aman bila tick jalan dua kali. Berhenti saat dusun menjawab.
 */
export async function prosesEskalasi(sekarang = new Date()) {
  const cad = menit(process.env.ESKALASI_MENIT_CADANGAN, 3);
  const bpbd = menit(process.env.ESKALASI_MENIT_BPBD, 6);
  const batas = new Date(sekarang.getTime() - 24 * 3600_000);
  const kejadian = await db.kejadian.findMany({ where: { dibuatPada: { gte: batas }, status: { in: ["ACTUAL", "SIMULASI"] } } });
  for (const k of kejadian) {
    const kirim = await db.lini.findMany({ where: { kejadianId: k.id, jenis: "SMS_TERKIRIM" }, orderBy: { waktu: "asc" } });
    const pertama = new Map<string, Date>();
    for (const l of kirim) if (l.dusunKode && !pertama.has(l.dusunKode)) pertama.set(l.dusunKode, l.waktu);
    for (const [dusunKode, t0] of pertama) {
      const jawab = await db.tandaTerima.findFirst({ where: { kejadianId: k.id, dusunKode } });
      if (jawab) continue;
      const umur = (sekarang.getTime() - t0.getTime()) / 60_000;
      const tahap = async (n: number) => db.eskalasi.findFirst({ where: { kejadianId: k.id, dusunKode, tahap: n } });
      if (umur >= cad && !(await tahap(2))) {
        await eskalasiSms(dusunKode, k.id);
        await db.eskalasi.create({ data: { kejadianId: k.id, dusunKode, tahap: 2 } });
        await db.lini.create({ data: { kejadianId: k.id, jenis: "ESKALASI_CADANGAN", dusunKode } });
        await catatAudit({ siapa: "sistem", tindakan: "ESKALASI_CADANGAN", objek: `${k.id}/${dusunKode}` });
      }
      if (umur >= bpbd && !(await tahap(3))) {
        await db.eskalasi.create({ data: { kejadianId: k.id, dusunKode, tahap: 3 } });
        await db.lini.create({ data: { kejadianId: k.id, jenis: "ESKALASI_BPBD_DIAM", dusunKode } });
        await catatAudit({ siapa: "sistem", tindakan: "ESKALASI_BPBD_DIAM", objek: `${k.id}/${dusunKode}` });
      }
    }
  }
}
