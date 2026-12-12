import "server-only";
import { NextResponse, type NextRequest } from "next/server";
import { ZodError } from "zod";

export type KodeGalat = "VALIDASI" | "TIDAK_LOGIN" | "DILARANG" | "TIDAK_ADA" | "TERLALU_SERING" | "SERVER";
const STATUS: Record<KodeGalat, number> = { VALIDASI: 400, TIDAK_LOGIN: 401, DILARANG: 403, TIDAK_ADA: 404, TERLALU_SERING: 429, SERVER: 500 };

export class GalatServer extends Error {
  constructor(public kode: KodeGalat, pesan: string, public field?: string, public tunggu?: number) {
    super(pesan);
  }
}

export function galat(kode: KodeGalat, pesan: string, field?: string) {
  return NextResponse.json({ error: { kode, pesan, ...(field ? { field } : {}) } }, { status: STATUS[kode] });
}

export const ok = <T>(data: T, init?: ResponseInit) => NextResponse.json(data, init);

export function ipDari(req: NextRequest): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "lokal";
}

/** Bungkus route: ubah galat jadi format B5; jangan bocorkan detail internal. */
export function api<A extends unknown[]>(fn: (req: NextRequest, ...a: A) => Promise<Response>) {
  return async (req: NextRequest, ...a: A): Promise<Response> => {
    try {
      return await fn(req, ...a);
    } catch (e) {
      if (e instanceof GalatServer) {
        const r = galat(e.kode, e.message, e.field);
        if (e.tunggu) r.headers.set("Retry-After", String(e.tunggu));
        return r;
      }
      if (e instanceof ZodError) {
        const i = e.issues[0];
        return galat("VALIDASI", i?.message ?? "Masukan tidak valid", i?.path.join("."));
      }
      console.error("galat server:", e instanceof Error ? e.message : "tak dikenal");
      return galat("SERVER", "Terjadi kesalahan di server");
    }
  };
}

export async function bacaJson(req: NextRequest): Promise<unknown> {
  try {
    return await req.json();
  } catch {
    throw new GalatServer("VALIDASI", "Isi permintaan harus JSON");
  }
}
