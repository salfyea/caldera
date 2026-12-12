import "server-only";
import { db } from "./db";
import { simpanCache } from "./magma/cache";
import type { KrbTitik } from "./krb";

const AWALAN = "krb-titik:";

/** Hasil cek KRB per titik fasilitas disimpan di cache basis data, tidak di repo. */
export const simpanKrbTitik = (id: string, label: string | null) => simpanCache(AWALAN + id, { label }, 86_400);

export async function ambilKrbTitik(): Promise<Map<string, KrbTitik>> {
  const baris = await db.cacheApi.findMany({ where: { endpoint: { startsWith: AWALAN } } });
  return new Map(baris.map((b) => [b.endpoint.slice(AWALAN.length), { label: (b.jawaban as { label: string | null }).label, diperiksaPada: b.diambilPada.toISOString() }]));
}
