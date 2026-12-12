import "server-only";
import { createHash, randomInt } from "node:crypto";
import { db } from "../db";
import { catatAudit } from "../audit";
import { jadwalkanAkun, jadwalkanDusun } from "../notifikasi/jadwal";

const ALFABET = "ACDEFGHJKMNPQRTUVWXY"; // tanpa huruf mirip O/0, I/1

export const sha256Teks = (t: string) => createHash("sha256").update(t, "utf8").digest("hex");

export function kodePendek(): string {
  return Array.from({ length: 4 }, () => ALFABET[randomInt(ALFABET.length)]).join("");
}

/** SAAT-03. teksResmi disimpan PERSIS seperti diterima. Dipanggil dua kali dengan data sama -> satu kejadian. */
export async function buatKejadian(o: {
  sumber: string;
  teksResmi: string;
  idSumber: string;
  status: "ACTUAL" | "EXERCISE" | "SIMULASI";
  teksResmiUtuh?: boolean;
  tanggalAsliData?: string;
}) {
  const kunciAntiGanda = sha256Teks(`${o.status}|${o.sumber}|${o.idSumber}`);
  const ada = await db.kejadian.findUnique({ where: { kunciAntiGanda } });
  if (ada) {
    await jadwalkanAkun(ada.id);
    await jadwalkanDusun(ada.id);
    return { kejadian: ada, baru: false };
  }
  for (let i = 0; i < 20; i++) {
    let kejadian;
    try {
      kejadian = await db.kejadian.create({
        data: { kode: kodePendek(), sumber: o.sumber, teksResmi: o.teksResmi, teksResmiUtuh: o.teksResmiUtuh ?? o.status !== "ACTUAL", sha256: sha256Teks(o.teksResmi), status: o.status, tanggalAsliData: o.tanggalAsliData, kunciAntiGanda },
      });
    } catch (e) {
      const sudah = await db.kejadian.findUnique({ where: { kunciAntiGanda } });
      if (sudah) {
        await jadwalkanAkun(sudah.id);
        await jadwalkanDusun(sudah.id);
        return { kejadian: sudah, baru: false };
      } // balapan: sudah dibuat proses lain
      if (i === 19) throw e; // tabrakan kode berulang
      continue;
    }
    await db.lini.create({ data: { kejadianId: kejadian.id, jenis: "KEJADIAN_DIBENTUK", keterangan: o.sumber } });
    await catatAudit({ siapa: "sistem", tindakan: "KEJADIAN_DIBENTUK", objek: `${kejadian.id}/${o.status}/${o.sumber}` });
    await jadwalkanAkun(kejadian.id);
    await jadwalkanDusun(kejadian.id);
    return { kejadian, baru: true };
  }
  throw new Error("gagal membuat kejadian");
}

/** Bandingkan jawaban lama dan baru; true bila berubah. */
export function berubah(lama: unknown, baru: unknown): boolean {
  return JSON.stringify(lama) !== JSON.stringify(baru);
}
