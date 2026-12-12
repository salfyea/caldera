import "server-only";
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

function kunci(): Buffer {
  const k = Buffer.from(process.env.TOKEN_ENC_KEY ?? "", "base64");
  if (k.length !== 32) throw new Error("TOKEN_ENC_KEY harus 32 byte base64");
  return k;
}

/** AES-256-GCM untuk token MAGMA di DB. */
export function enkripsi(teks: string) {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", kunci(), iv);
  const enc = Buffer.concat([c.update(teks, "utf8"), c.final()]);
  return { tokenEnc: enc.toString("base64"), iv: iv.toString("base64"), tag: c.getAuthTag().toString("base64") };
}

export function dekripsi(p: { tokenEnc: string; iv: string; tag: string }): string {
  const d = createDecipheriv("aes-256-gcm", kunci(), Buffer.from(p.iv, "base64"));
  d.setAuthTag(Buffer.from(p.tag, "base64"));
  return Buffer.concat([d.update(Buffer.from(p.tokenEnc, "base64")), d.final()]).toString("utf8");
}
