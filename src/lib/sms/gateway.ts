import "server-only";
import { samarkanNomor } from "../audit";
import { db } from "../db";
import { rateLimit } from "../rateLimit";

/** +62 normalisasi: 08xx -> +628xx, 62xx -> +62xx. */
export function normalisasiNomor(n: string): string {
  const d = n.replace(/[^\d+]/g, "");
  if (d.startsWith("+62")) return d;
  if (d.startsWith("62")) return "+" + d;
  if (d.startsWith("0")) return "+62" + d.slice(1);
  return d;
}

export type Meta = { kejadianId?: string; dusunKode?: string };
export type KirimFn = (nomor: string[], teks: string, meta?: Meta) => Promise<void>;
export const terkirimSimulasi: { nomor: string; teks: string }[] = [];

/**
 * SMS_MODE=simulasi (bawaan): tidak ada SMS keluar. Pesan disimpan di lini waktu (jenis SMS_SIMULASI, nomor tersamar)
 * supaya tampil di dasbor BPBD dan bisa "dibalas" lewat tombol simulasi untuk demo tanpa HP.
 * SMS_MODE=gateway: POST {SMS_GATEWAY_URL}/message (SMS Gateway for Android, mode lokal, basic auth).
 */
export const kirimSms: KirimFn = async (nomor, teks, meta) => {
  const daftar = nomor.map(normalisasiNomor);
  if ((process.env.SMS_MODE ?? "simulasi") !== "gateway") {
    for (const n of daftar) {
      terkirimSimulasi.push({ nomor: n, teks });
      const tanpaTautanRahasia = teks.replace(/https?:\/\/\S+/g, "[tautan disamarkan]");
      await db.lini.create({ data: { kejadianId: meta?.kejadianId, dusunKode: meta?.dusunKode, jenis: "SMS_SIMULASI", keterangan: `${samarkanNomor(n)} | ${tanpaTautanRahasia}` } });
      console.log(`[sms simulasi] ke ${samarkanNomor(n)} (${teks.length} karakter)`);
    }
    return;
  }
  const base = process.env.SMS_GATEWAY_URL;
  if (!base) throw new Error("SMS_GATEWAY_URL belum diisi");
  const auth = Buffer.from(`${process.env.SMS_GATEWAY_USER ?? ""}:${process.env.SMS_GATEWAY_PASS ?? ""}`).toString("base64");
  for (const n of daftar) {
    rateLimit(`sms:${n}`, 30, 60);
    const res = await fetch(`${base.replace(/\/$/, "")}/message`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Basic ${auth}` },
      body: JSON.stringify({ textMessage: { text: teks }, phoneNumbers: [n] }),
    });
    if (!res.ok) throw new Error(`Gateway SMS ${res.status}`);
    await new Promise((r) => setTimeout(r, 2000)); // 1 SMS per 2 detik
  }
};
