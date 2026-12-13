import { z } from "zod";
import { catatLapor, wargaDariCookie } from "@/lib/absen";
import { db } from "@/lib/db";
import { api, bacaJson, GalatServer, ipDari, ok } from "@/lib/http";
import { rateLimit } from "@/lib/rateLimit";

const Req = z.object({ kejadianId: z.string().max(40), jenis: z.enum(["BACA", "DI_TITIK_KUMPUL"]) });
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Idempoten per (perangkat, kejadian, jenis). Bila warga sudah masuk, tercatat juga di absen. Tanpa lokasi. */
export const POST = api(async (req, ctx: { params: Promise<{ kodeDusun: string }> }) => {
  rateLimit(`baca:${ipDari(req)}`, 30, 60);
  const { kodeDusun } = await ctx.params;
  const perangkat = req.headers.get("x-token-perangkat") ?? "";
  if (!UUID.test(perangkat)) throw new GalatServer("VALIDASI", "Token perangkat tidak valid", "X-Token-Perangkat");
  const { kejadianId, jenis } = Req.parse(await bacaJson(req));
  const [d, k] = await Promise.all([db.dusun.findUnique({ where: { kode: kodeDusun.slice(0, 10) } }), db.kejadian.findUnique({ where: { id: kejadianId } })]);
  if (!d || !k) throw new GalatServer("TIDAK_ADA", "Dusun atau kejadian tidak ada");
  await db.bacaWarga.upsert({
    where: { kejadianId_tokenPerangkat_jenis: { kejadianId, tokenPerangkat: perangkat, jenis } },
    create: { kejadianId, dusunKode: d.kode, tokenPerangkat: perangkat, jenis },
    update: {},
  });
  const w = await wargaDariCookie(req);
  if (w) await catatLapor(w.id, k.id, jenis);
  return ok({ ok: true });
});
