import "server-only";
import { db } from "../db";
import { dekripsi, enkripsi } from "./crypto";
import { pakaiKuota } from "./quota";
import { setTimeout as jeda } from "node:timers/promises";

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
export class LoginMenunggu extends Error {
  constructor(public tungguDetik: number) {
    super("Login MAGMA menunggu batas waktu berikutnya");
  }
}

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
  if (baris?.loginBerikutnya && baris.loginBerikutnya.getTime() > Date.now()) {
    throw new LoginMenunggu(Math.ceil((baris.loginBerikutnya.getTime() - Date.now()) / 1000));
  }
  await pakaiKuota(true);
  // Klaim jendela login di DB sebelum request. Dua proses web/worker tidak boleh login bersamaan.
  const sekarang = new Date();
  const berikutnya = new Date(sekarang.getTime() + 3600_000);
  if (!baris) {
    try {
      await db.tokenMagma.create({ data: { id: 1, tokenEnc: "", iv: "", tag: "", dibuatPada: sekarang, loginBerikutnya: berikutnya } });
    } catch {
      throw new LoginMenunggu(3600);
    }
  } else {
    const klaim = await db.tokenMagma.updateMany({
      where: { id: 1, gagalBeruntun: { lt: 3 }, OR: [{ loginBerikutnya: null }, { loginBerikutnya: { lte: sekarang } }] },
      data: { loginBerikutnya: berikutnya, dibuatPada: sekarang },
    });
    if (!klaim.count) throw new LoginMenunggu(3600);
  }
  // Dokumentasi publik: POST /api/login/stakeholder?app_id=...&secret_key=... (query param). Respons: {token, type, days_remaining, expired_at}
  const q = `app_id=${encodeURIComponent(e.id)}&secret_key=${encodeURIComponent(e.rahasia)}`;
  const res = await fetchImpl(`${e.base}/api/login/stakeholder?${q}`, { method: "POST" });
  if (res.status === 429) {
    const tunggu = retryAfter(res.headers.get("Retry-After"), 3600);
    await db.tokenMagma.upsert({
      where: { id: 1 },
      create: { id: 1, tokenEnc: "", iv: "", tag: "", dibuatPada: new Date(), loginBerikutnya: new Date(Date.now() + Math.max(3600, tunggu) * 1000) },
      update: { loginBerikutnya: new Date(Date.now() + Math.max(3600, tunggu) * 1000) },
    });
    throw new TerlaluSering(Math.max(3600, tunggu));
  }
  const data = (await res.json().catch(() => null)) as Record<string, unknown> | null;
  const token = pilihToken(data);
  if (!res.ok || !token) {
    await db.tokenMagma.upsert({
      where: { id: 1 },
      create: { id: 1, tokenEnc: "", iv: "", tag: "", dibuatPada: new Date(), gagalBeruntun: 1 },
      update: { gagalBeruntun: (baris?.gagalBeruntun ?? 0) + 1, tokenEnc: "", iv: "", tag: "" },
    });
    throw new Error(`Login MAGMA gagal (${res.status})`);
  }
  const enc = enkripsi(token);
  await db.tokenMagma.upsert({
    where: { id: 1 },
    create: { id: 1, ...enc, dibuatPada: new Date(), gagalBeruntun: 0, loginBerikutnya: new Date(Date.now() + 3600_000) },
    update: { ...enc, dibuatPada: new Date(), gagalBeruntun: 0, loginBerikutnya: new Date(Date.now() + 3600_000) },
  });
  return token;
}

function retryAfter(header: string | null, bawaan: number): number {
  if (!header) return bawaan;
  const angka = Number(header);
  const detik = Number.isFinite(angka) ? angka : (Date.parse(header) - Date.now()) / 1000;
  return Number.isFinite(detik) ? Math.max(1, Math.min(86_400, Math.ceil(detik))) : bawaan;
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
  try {
    return await login();
  } catch (e) {
    if (!(e instanceof LoginMenunggu)) throw e;
    const klaim = await db.tokenMagma.findUnique({ where: { id: 1 } });
    // Permintaan lain baru saja mengklaim login. Tunggu singkat sampai token tersimpan.
    if (!klaim || Date.now() - klaim.dibuatPada.getTime() > 10_000) throw e;
    for (let i = 0; i < 20; i++) {
      await jeda(250);
      const token = await db.tokenMagma.findUnique({ where: { id: 1 } });
      if (token?.tokenEnc) return dekripsi(token);
    }
    throw e;
  }
}

export async function magmaFetch(path: string, o: { penting?: boolean } = {}): Promise<unknown> {
  if (!path.startsWith("/") || path.startsWith("//")) throw new Error("Jalur MAGMA tidak valid");
  const batas = await db.tokenMagma.findUnique({ where: { id: 1 }, select: { apiBerikutnya: true } });
  if (batas?.apiBerikutnya && batas.apiBerikutnya.getTime() > Date.now()) {
    throw new TerlaluSering(Math.ceil((batas.apiBerikutnya.getTime() - Date.now()) / 1000));
  }
  const url = `${env().base}${path.startsWith("/") ? path : "/" + path}`;
  const panggil = async (t: string) => fetchImpl(url, { headers: { Authorization: `Bearer ${t}` } });
  const token = await getToken();
  await pakaiKuota(!!o.penting);
  let res = await panggil(token);
  if (res.status === 401 || res.status === 403) {
    await db.tokenMagma.update({ where: { id: 1 }, data: { tokenEnc: "", iv: "", tag: "" } });
    const baru = await login();
    await pakaiKuota(!!o.penting);
    res = await panggil(baru);
  }
  if (res.status === 429) {
    const tunggu = retryAfter(res.headers.get("Retry-After"), 60);
    await db.tokenMagma.update({ where: { id: 1 }, data: { apiBerikutnya: new Date(Date.now() + tunggu * 1000) } });
    throw new TerlaluSering(tunggu);
  }
  if (!res.ok) throw new Error(`MAGMA ${res.status}`);
  return res.json() as Promise<unknown>;
}

export async function statusLogin() {
  const b = await db.tokenMagma.findUnique({ where: { id: 1 } });
  return { adaToken: !!b?.tokenEnc, gagalBeruntun: b?.gagalBeruntun ?? 0, dihentikan: (b?.gagalBeruntun ?? 0) >= 3, loginBerikutnya: b?.loginBerikutnya?.toISOString() ?? null, apiBerikutnya: b?.apiBerikutnya?.toISOString() ?? null };
}
