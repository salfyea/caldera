// Sesi bertanda tangan HMAC (Web Crypto, jalan di Node dan middleware). Cookie httpOnly, 8 jam.
export const NAMA_COOKIE = "caldera_sesi";
export const UMUR_SESI_DETIK = 8 * 3600;

export const opsiCookieSesi = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: UMUR_SESI_DETIK,
});

export type IsiSesi = { id: string; peran: string; nama: string; exp: number };

const enc = new TextEncoder();
const b64 = (buf: ArrayBuffer | Uint8Array) => {
  const u = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let s = "";
  u.forEach((c) => (s += String.fromCharCode(c)));
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};
const unb64 = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));

async function kunci() {
  const rahasia = process.env.SESSION_SECRET;
  if (!rahasia || rahasia.length < 32) throw new Error("SESSION_SECRET kurang dari 32 karakter");
  return crypto.subtle.importKey("raw", enc.encode(rahasia), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}

export async function buatSesi(s: Omit<IsiSesi, "exp">, umur = UMUR_SESI_DETIK): Promise<string> {
  const isi = b64(enc.encode(JSON.stringify({ ...s, exp: Math.floor(Date.now() / 1000) + umur })));
  const ttd = b64(await crypto.subtle.sign("HMAC", await kunci(), enc.encode(isi)));
  return `${isi}.${ttd}`;
}

export async function bacaSesi(cookie: string | undefined | null): Promise<IsiSesi | null> {
  if (!cookie) return null;
  const [isi, ttd] = cookie.split(".");
  if (!isi || !ttd) return null;
  try {
    const sah = await crypto.subtle.verify("HMAC", await kunci(), unb64(ttd), enc.encode(isi));
    if (!sah) return null;
    const s = JSON.parse(new TextDecoder().decode(unb64(isi))) as IsiSesi;
    return s.exp > Date.now() / 1000 ? s : null;
  } catch {
    return null;
  }
}
