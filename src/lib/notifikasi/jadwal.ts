import "server-only";
import { db } from "../db";

type Penerima = { jenis: "AKUN" | "KONTAK"; id: string; tahap: "AWAL" | "CADANGAN" };

async function buat(kejadianId: string, penerima: Penerima) {
  const k = await db.kejadian.findUniqueOrThrow({ where: { id: kejadianId } });
  if (k.status === "ACTUAL" && !k.teksResmiUtuh) return null;
  const judul = `${k.status === "SIMULASI" ? "SIMULASI, BUKAN STATUS RESMI — " : k.status === "EXERCISE" ? "UJI (LATIHAN) — " : ""}${penerima.tahap === "CADANGAN" ? "Eskalasi — " : ""}Kabar CALDERA ${k.kode}`;
  const n = await db.notifikasi.upsert({
    where: { kejadianId_penerimaJenis_penerimaId_tahap: { kejadianId, penerimaJenis: penerima.jenis, penerimaId: penerima.id, tahap: penerima.tahap } },
    create: { kejadianId, penerimaJenis: penerima.jenis, penerimaId: penerima.id, tahap: penerima.tahap, judul, teks: k.teksResmi },
    update: {},
  });
  const kanal: ("PUSH" | "EMAIL" | "WHATSAPP" | "SMS")[] = ["PUSH"];
  if (penerima.jenis === "AKUN") {
    const a = await db.akun.findUnique({ where: { id: penerima.id } });
    if (a?.email && !a.email.endsWith("@contoh.id")) kanal.push("EMAIL");
  } else {
    const c = await db.kontak.findUnique({ where: { id: penerima.id } });
    if (c?.email) kanal.push("EMAIL");
    if (c?.waOptIn) kanal.push("WHATSAPP");
    kanal.push("SMS");
  }
  for (const jenis of kanal) {
    await db.pengirimanNotifikasi.upsert({
      where: { notifikasiId_kanal: { notifikasiId: n.id, kanal: jenis } },
      create: { notifikasiId: n.id, kanal: jenis }, update: {},
    });
  }
  return n;
}

export const jadwalkanKontak = (kejadianId: string, kontakId: string, tahap: "AWAL" | "CADANGAN" = "AWAL") =>
  buat(kejadianId, { jenis: "KONTAK", id: kontakId, tahap });

export async function jadwalkanAkun(kejadianId: string) {
  const akun = await db.akun.findMany({ where: { peran: { in: ["R1", "R2", "R3", "R6"] } }, select: { id: true } });
  for (const a of akun) await buat(kejadianId, { jenis: "AKUN", id: a.id, tahap: "AWAL" });
}

export async function jadwalkanDusun(kejadianId: string) {
  const k = await db.kejadian.findUniqueOrThrow({ where: { id: kejadianId } });
  // Uji dan latihan hanya untuk petugas dan kepala dusun; warga tidak dikirimi.
  if (k.status === "EXERCISE" || (k.status === "ACTUAL" && !k.teksResmiUtuh)) return;
  const dusun = await db.dusun.findMany({ select: { kode: true } });
  for (const d of dusun) {
    const n = await db.notifikasi.upsert({
      where: { kejadianId_penerimaJenis_penerimaId_tahap: { kejadianId, penerimaJenis: "DUSUN", penerimaId: d.kode, tahap: "AWAL" } },
      create: { kejadianId, penerimaJenis: "DUSUN", penerimaId: d.kode, tahap: "AWAL", judul: `${k.status === "SIMULASI" ? "SIMULASI, BUKAN STATUS RESMI — " : ""}Kabar CALDERA ${k.kode}`, teks: k.teksResmi }, update: {},
    });
    await db.pengirimanNotifikasi.upsert({ where: { notifikasiId_kanal: { notifikasiId: n.id, kanal: "PUSH" } }, create: { notifikasiId: n.id, kanal: "PUSH" }, update: {} });
  }
}

export async function tandaiSms(notifikasiId: string | undefined, status: "SENT" | "SIMULATED" | "FAILED") {
  if (!notifikasiId) return;
  await db.pengirimanNotifikasi.update({
    where: { notifikasiId_kanal: { notifikasiId, kanal: "SMS" } },
    data: { status, percobaan: { increment: 1 }, dikirimPada: status === "FAILED" ? null : new Date(), kodeGalat: status === "FAILED" ? "GATEWAY" : null },
  });
}
