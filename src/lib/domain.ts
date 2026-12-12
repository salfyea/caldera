import "server-only";
import { bangunAtribusi } from "./atribusi";
import { db } from "./db";
import { GalatServer } from "./http";
import { validasiToken } from "./auth/undangan";

export const dasarUrl = () => (process.env.PUBLIC_BASE_URL ?? "http://localhost:3000").replace(/\/$/, "");

export async function kontakDariToken(token: string) {
  const t = await validasiToken(token);
  if (!t) throw new GalatServer("DILARANG", "Tautan tidak berlaku");
  return t;
}

/** Kejadian terbaru untuk dusun: yang pernah dikirimi SMS, selain uji. Cadangan: kejadian terbaru selain uji. */
export async function kejadianAktifDusun(dusunKode: string) {
  const batas = new Date(Date.now() - 48 * 3600_000);
  const lini = await db.lini.findMany({ where: { dusunKode, jenis: "SMS_TERKIRIM", waktu: { gte: batas } }, orderBy: { waktu: "desc" }, take: 5 });
  for (const l of lini) {
    const k = l.kejadianId ? await db.kejadian.findUnique({ where: { id: l.kejadianId } }) : null;
    if (k && k.status !== "EXERCISE") return k;
  }
  return db.kejadian.findFirst({ where: { status: { not: "EXERCISE" }, dibuatPada: { gte: batas } }, orderBy: { dibuatPada: "desc" } });
}

export async function tandaDusun(kejadianId: string, dusunKode: string): Promise<"BELUM" | "DITERIMA" | "DIUMUMKAN"> {
  const t = await db.tandaTerima.findMany({ where: { kejadianId, dusunKode } });
  return t.some((x) => x.jenis === "DIUMUMKAN") ? "DIUMUMKAN" : t.some((x) => x.jenis === "DITERIMA") ? "DITERIMA" : "BELUM";
}

export function teksBagikan(k: { status: string; teksResmi: string; dibuatPada: Date }, tautan: string) {
  const awal = k.status === "SIMULASI" ? "SIMULASI, BUKAN STATUS RESMI\n" : "";
  return `${awal}[CALDERA] ${k.teksResmi}\nSumber: MAGMA Indonesia, PVMBG. CALDERA bukan kanal peringatan resmi PVMBG.\n${tautan}`;
}

export const atribusiKejadian = (k: { status: string; dibuatPada: Date; tanggalAsliData?: string | null; sumber?: string }) => {
  const a = bangunAtribusi({ waktuData: k.dibuatPada, simulasi: k.status === "SIMULASI", tanggalAsliData: k.tanggalAsliData });
  // Tanpa arsip VAR, teks replay berasal dari siaran pers ESDM, bukan dari API MAGMA.
  return k.sumber?.startsWith("simulasi-rilis:") ? { ...a, sumber: "Siaran pers Kementerian ESDM (PVMBG)" } : a;
};

export async function droppingDusun(dusunKode: string) {
  const baris = await db.dropping.findMany({ where: { dusunKode }, orderBy: { waktu: "desc" }, take: 20 });
  const out = [];
  for (const d of baris) {
    const isi = await db.isiDropping.findMany({ where: { droppingId: d.id } });
    out.push({ id: d.id, nama: d.nama ?? `Titik bantuan ${d.id.slice(-4)}`, totalPaket: d.jumlahPaket, isi: isi.map((i) => ({ kategori: i.kategori, jumlahPaket: i.jumlahPaket })), tiba: d.tiba });
  }
  return out;
}

export function teksKonfirmasi(nama: string, jadwal: string, tautan: string) {
  return `[CALDERA] Titik ambil yang dikonfirmasi petugas desa: ${nama}, ${jadwal}. ${tautan}`;
}
