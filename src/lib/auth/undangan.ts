import "server-only";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { db } from "../db";

const sha = (t: string) => createHash("sha256").update(t).digest("hex");
const TUJUH_HARI = 7 * 24 * 3600 * 1000;

/** Token mentah hanya dikembalikan sekali; di DB hanya sha256-nya. */
export async function buatUndangan(kontakId: string): Promise<string> {
  const kontak = await db.kontak.findUniqueOrThrow({ where: { id: kontakId } });
  const token = randomBytes(32).toString("base64url");
  await db.undangan.create({
    data: { tokenHash: sha(token), kontakId, dusunKode: kontak.dusunKode, kedaluwarsa: new Date(Date.now() + TUJUH_HARI) },
  });
  return token;
}

export type HasilToken = { kontakId: string; dusunKode: string; peran: string };

export async function validasiToken(token: string): Promise<HasilToken | null> {
  if (!token || token.length > 200) return null;
  const h = sha(token);
  const u = await db.undangan.findUnique({ where: { tokenHash: h } });
  if (!u) return null;
  const a = Buffer.from(u.tokenHash);
  const b = Buffer.from(h);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  if (u.kedaluwarsa.getTime() < Date.now()) return null;
  const kontak = await db.kontak.findUnique({ where: { id: u.kontakId } });
  if (!kontak) return null;
  return { kontakId: kontak.id, dusunKode: kontak.dusunKode, peran: kontak.peran };
}
