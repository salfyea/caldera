import fs from "node:fs/promises";
import path from "node:path";
import { cekPeran } from "@/lib/auth/akses";
import { api, GalatServer, ok } from "@/lib/http";
import { db } from "@/lib/db";
import { namaTitik } from "@/lib/namaTitik";
import { ambilKrbTitik } from "@/lib/krbTitik";

// Reference preview 05D only. No new polling, approval or dropping writes.
export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const GET = api(async (req) => {
  await cekPeran(req, ["R2"]);
  const s = req.nextUrl.searchParams.get("skenario") ?? "S2";
  const o = req.nextUrl.searchParams.get("opsi") ?? "C";
  if (!["S0", "S1", "S2"].includes(s) || !["A", "B", "C"].includes(o)) {
    throw new GalatServer("VALIDASI", "Pilihan skenario atau opsi tidak valid");
  }
  const base = path.join(process.cwd(), "data/gis/05d");
  const read = async (name: string) => JSON.parse(await fs.readFile(path.join(base, name), "utf8"));
  const folder = `${s}_${o}`;
  const [model, batas, jalan, jangkauan, grid, gangguan] = await Promise.all([
    read("baseline.json"), read("batas_desa.geojson"), read("jaringan_jalan.geojson"),
    read(`${folder}/jangkauan_jalan.geojson`), read(`${folder}/grid_cakupan_bangunan.geojson`),
    s === "S0" ? Promise.resolve({ type: "FeatureCollection", features: [] }) : read(`ruas_terputus_${s}.geojson`),
  ]);
  const opsi = model.scenarios[s].find((x: { option: string }) => x.option === o);
  if (!opsi) throw new GalatServer("TIDAK_ADA", "Opsi tidak tersedia");
  // Use existing event store. Expose metadata only, never protected raw payload.
  const latest = await db.kejadian.findFirst({ where: { status: { not: "EXERCISE" } }, orderBy: { dibuatPada: "desc" } });
  const replay = latest?.status === "SIMULASI" && /^simulasi(-rilis)?:semeru-2025-11-19$/.test(latest.sumber ?? "") && latest.tanggalAsliData === "2025-11-19";
  const fixtureReviewed = Boolean(replay && latest?.teksResmiUtuh && latest.teksResmi.trim() && !latest.teksResmi.includes("<TEKS RESMI CONTOH"));
  const krb = await ambilKrbTitik();
  const dusun = await db.dusun.findMany({ select: { nama: true, lat: true, lng: true } });
  const denganKrb = { ...opsi, sites: opsi.sites.map((t: { titik_id: string; name: string; poi_lat: number; poi_lng: number }) =>
    ({ ...t, name: namaTitik(t.name, t.poi_lat, t.poi_lng, dusun), krb: krb.get(t.titik_id) ?? null })) };
  return ok({
    versi: "05D_EXPERIMENTAL", label: "SIMULASI", satuan: model.unit, thresholdMinutes: model.threshold_minutes,
    totalPaket: model.stock_total, skenario: s, opsi: denganKrb, layer: { batas, jalan, jangkauan, grid, gangguan },
    konteks: latest ? { id: latest.id, kode: latest.kode, status: latest.status, tanggalAsliData: latest.tanggalAsliData,
      reviewSumber: fixtureReviewed ? "REPLAY_PERLU_TINJAU_PETUGAS" : "SUMBER_PERLU_VERIFIKASI" } : null,
    statusRencana: "DRAFT_BELUM_TERVERIFIKASI", publishToResidents: false,
  }, { headers: { "Cache-Control": "private, no-store" } });
});
