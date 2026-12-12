// Pemuat data layar: mock bila NEXT_PUBLIC_PAKAI_MOCK=1, selain itu endpoint nyata.
import type { z } from "zod";

export const PAKAI_MOCK = process.env.NEXT_PUBLIC_PAKAI_MOCK === "1";

export class GalatApi extends Error {
  constructor(
    public status: number,
    public kode: string,
    pesan: string,
    public field?: string,
  ) {
    super(pesan);
  }
}

export async function ambil<T>(
  jalur: string,
  skema: z.ZodType<T>,
  mock: () => Promise<unknown>,
  init?: RequestInit,
): Promise<T> {
  if (PAKAI_MOCK) return skema.parse(await mock());
  // GET dibatasi 8 detik supaya sinyal lemah jatuh ke kabar tersimpan, bukan memuat terus.
  const signal = !init?.method ? AbortSignal.timeout?.(8000) : undefined;
  const res = await fetch(jalur, { signal, ...init, headers: { "Content-Type": "application/json", ...init?.headers } });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const e = data?.error;
    throw new GalatApi(res.status, e?.kode ?? "SERVER", e?.pesan ?? "Terjadi kesalahan", e?.field);
  }
  return skema.parse(data);
}
