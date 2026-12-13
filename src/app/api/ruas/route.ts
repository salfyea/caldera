import fs from "node:fs";
import path from "node:path";
import { cekPeran } from "@/lib/auth/akses";
import { catatAudit } from "@/lib/audit";
import { db } from "@/lib/db";
import { api, bacaJson, GalatServer, ok } from "@/lib/http";
import { RuasReq } from "@/lib/schema";

type Geo = { features: { id?: string; properties?: { nama?: string }; geometry: { type: "LineString"; coordinates: [number, number][] } }[] };
const muatGeo = (): Geo => JSON.parse(fs.readFileSync(path.join(process.cwd(), "data/gis/ruas.geojson"), "utf-8"));

/** PASCA-01. Status jalan SELALU diisi manusia dengan sumber dan waktu. */
export const POST = api(async (req) => {
  const s = await cekPeran(req, ["R2"]);
  const b = RuasReq.parse(await bacaJson(req));
  const w = new Date(b.waktu);
  if (Number.isNaN(w.getTime())) throw new GalatServer("VALIDASI", "waktu tidak valid", "waktu");
  if (w.getTime() > Date.now() + 60_000) throw new GalatServer("VALIDASI", "waktu tidak boleh di masa depan", "waktu");
  const ruas = muatGeo().features.find((f) => f.id === b.ruasId);
  if (!ruas) throw new GalatServer("TIDAK_ADA", "Ruas tidak ada", "ruasId");
  const data = { status: b.status, sumber: b.sumber, waktu: w, pengisiId: s.id, geom: ruas.geometry as object, catatan: b.catatan ?? null };
  await db.ruasJalan.upsert({ where: { id: b.ruasId }, create: { id: b.ruasId, ...data }, update: data });
  await catatAudit({ siapa: s.id, tindakan: `RUAS_${b.status}`, objek: `${b.ruasId} sumber=${b.sumber}`.slice(0, 190) });
  return ok({ ok: true });
});

export const GET = api(async (req) => {
  await cekPeran(req, ["R2", "R3"]);
  const semua = muatGeo();
  const tersimpan = await db.ruasJalan.findMany();
  const akun = await db.akun.findMany({ where: { id: { in: tersimpan.map((r) => r.pengisiId) } } });
  return ok({
    type: "FeatureCollection",
    features: tersimpan.map((r) => ({
      type: "Feature",
      geometry: r.geom,
      properties: { id: r.id, status: r.status, sumber: r.sumber, waktu: r.waktu.toISOString(), catatan: r.catatan, pengisi: akun.find((a) => a.id === r.pengisiId)?.nama ?? "-", simulasi: true },
    })),
    semuaRuas: semua.features.map((f) => ({ type: "Feature", id: f.id, geometry: f.geometry, properties: { nama: f.properties?.nama ?? f.id } })),
  });
});
