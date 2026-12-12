import { cekPeran } from "@/lib/auth/akses";
import { db } from "@/lib/db";
import { api, ok } from "@/lib/http";
export const GET = api(async (req) => {
  await cekPeran(req, ["R1"]);
  const daftar = await db.pengirimanNotifikasi.findMany({ orderBy: { cobaPada: "desc" }, take: 200 });
  const ns = await db.notifikasi.findMany({ where: { id: { in: daftar.map((p) => p.notifikasiId) } }, select: { id: true, judul: true, kejadianId: true, penerimaJenis: true, tahap: true } });
  const kontakIds = await db.notifikasi.findMany({ where: { id: { in: daftar.map((p) => p.notifikasiId) }, penerimaJenis: "KONTAK" }, select: { id: true, penerimaId: true, judul: true, teks: true } });
  const kontak = await db.kontak.findMany({ where: { id: { in: kontakIds.map((n) => n.penerimaId) } }, select: { id: true, nomor: true, dusunKode: true } });
  const byKontak = new Map(kontak.map((c) => [c.id, c]));
  const manual = new Map(kontakIds.map((n) => { const c = byKontak.get(n.penerimaId); return [n.id, c ? `https://wa.me/${c.nomor.replace(/\D/g, "")}?text=${encodeURIComponent(`${n.judul}\n${n.teks}\n${process.env.PUBLIC_BASE_URL || "http://localhost:3000"}/w/${c.dusunKode}`)}` : null]; }));
  const byId = new Map(ns.map((n) => [n.id, n]));
  return ok({ daftar: daftar.map((p) => ({ ...p, notifikasi: byId.get(p.notifikasiId), whatsappManual: manual.get(p.notifikasiId) || null })) });
});
