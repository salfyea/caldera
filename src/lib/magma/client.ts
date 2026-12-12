import "server-only";
import { db } from "../db";
import { dekripsi, enkripsi } from "./crypto";
import { pakaiKuota } from "./quota";

/**
 * Klien API MAGMA (SAAT-01). HANYA server. Token dienkripsi di DB, login hanya saat belum ada
 * token atau 401/403, maksimal 3 gagal beruntun lalu berhenti. Token/secret tidak pernah dicetak.
 * Login dan bentuk respons mengikuti dokumentasi Postman publik. Respons data dikembalikan mentah (unknown).
 */
export class TerlaluSering extends Error {
  constructor(public tungguDetik: number) {
    super("Terlalu sering");
  }
}
export class LoginDihentikan extends Error {}

// Nama variabel: MAGMA_* (utama); APP_ID, APP_SECRET, SECRET_KEY (huruf besar/kecil) diterima sebagai cadangan.
const env = () => ({
  base: (process.env.MAGMA_BASE_URL ?? "").replace(/\/$/, ""),
  id: process.env.MAGMA_APP_ID ?? process.env.APP_ID ?? process.env.app_id ?? "",
  rahasia: process.env.MAGMA_SECRET_KEY ?? process.env.APP_SECRET ?? process.env.SECRET_KEY ?? process.env.secret_key ?? "",
});

let fetchImpl: typeof fetch = (...a) => fetch(...a);
export const _pakaiFetch = (f: typeof fetch) => (fetchImpl = f);

export async function login(): Promise<string> {
  const e = env();
  if (!e.base || !e.id || !e.rahasia) throw new Error("Kredensial MAGMA belum diisi di .env");
  const baris = await db.tokenMagma.findUnique({ where: { id: 1 } });
  if ((baris?.gagalBeruntun ?? 0) >= 3) throw new LoginDihentikan("Login dihentikan setelah 3 kegagalan; cek panel admin");
  await pakaiKuota(true);
  // Dokumentasi publik: POST /api/login/stakeholder?app_id=...&secret_key=... (query param). Respons: {token, type, days_remaining, expired_at}
  const q = `app_id=${encodeURIComponent(e.id)}&secret_key=${encodeURIComponent(e.rahasia)}`;
  const res = await fetchImpl(`${e.base}/api/login/stakeholder?${q}`, { method: "POST" });
  if (res.status === 429) throw new TerlaluSering(Number(res.headers.get("Retry-After") ?? 3600));
  const data = (await res.json().catch(() => null)) as Record<string, unknown> | null;
  const token = pilihToken(data);
  if (!res.ok || !token) {
    await db.tokenMagma.upsert({
      where: { id: 1 },
      create: { id: 1, tokenEnc: "", iv: "", tag: "", dibuatPada: new Date(), gagalBeruntun: 1 },
      update: { gagalBeruntun: (baris?.gagalBeruntun ?? 0) + 1 },
    });
    throw new Error(`Login MAGMA gagal (${res.status})`);
  }
  const enc = enkripsi(token);
  await db.tokenMagma.upsert({
    where: { id: 1 },
    create: { id: 1, ...enc, dibuatPada: new Date(), gagalBeruntun: 0 },
    update: { ...enc, dibuatPada: new Date(), gagalBeruntun: 0 },
  });
  return token;
}

function pilihToken(d: Record<string, unknown> | null): string | null {
  if (!d) return null;
  const dalam = (d.data && typeof d.data === "object" ? (d.data as Record<string, unknown>) : d) as Record<string, unknown>;
  for (const k of ["token", "access_token", "accessToken"]) if (typeof dalam[k] === "string") return dalam[k] as string;
  return null;
}

export async function getToken(): Promise<string> {
  const b = await db.tokenMagma.findUnique({ where: { id: 1 } });
  if (b?.tokenEnc) return dekripsi(b);
  return login();
}

export async function magmaFetch(path: string, o: { penting?: boolean } = {}): Promise<unknown> {
  await pakaiKuota(!!o.penting);
  const url = `${env().base}${path.startsWith("/") ? path : "/" + path}`;
  const panggil = async (t: string) => fetchImpl(url, { headers: { Authorization: `Bearer ${t}` } });
  let res = await panggil(await getToken());
  if (res.status === 401 || res.status === 403) res = await panggil(await login());
  if (res.status === 429) throw new TerlaluSering(Number(res.headers.get("Retry-After") ?? 60));
  if (!res.ok) throw new Error(`MAGMA ${res.status}`);
  return res.json() as Promise<unknown>;
}

export async function statusLogin() {
  const b = await db.tokenMagma.findUnique({ where: { id: 1 } });
  return { adaToken: !!b?.tokenEnc, gagalBeruntun: b?.gagalBeruntun ?? 0, dihentikan: (b?.gagalBeruntun ?? 0) >= 3 };
}
