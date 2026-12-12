import "server-only";
import { db } from "./db";

/** +62812****1234 */
export function samarkanNomor(n: string): string {
  return n.length <= 8 ? "****" : `${n.slice(0, 6)}****${n.slice(-4)}`;
}

/** Jangan masukkan token, sandi, atau nomor penuh ke sini. */
export async function catatAudit(a: { siapa: string; tindakan: string; objek: string }) {
  await db.logAudit.create({ data: { siapa: a.siapa.slice(0, 100), tindakan: a.tindakan.slice(0, 100), objek: a.objek.slice(0, 200) } });
}
