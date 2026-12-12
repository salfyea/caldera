import "server-only";
import { hash, verify } from "@node-rs/argon2";

// Argon2id (algorithm: 2)
export const hashSandi = (s: string) => hash(s, { algorithm: 2 });
export async function cocokSandi(hashTersimpan: string, s: string) {
  try {
    return await verify(hashTersimpan, s);
  } catch {
    return false;
  }
}
