import { z } from "zod";
import { cekPeran } from "@/lib/auth/akses";
import { bangunAtribusi } from "@/lib/atribusi";
import { api, GalatServer, ok } from "@/lib/http";
import { bacaCache, simpanCache } from "@/lib/magma/cache";
import { magmaFetch } from "@/lib/magma/client";
import { bacaHasilVar } from "@/lib/magma/var";

const Query = z.object({
  code: z.string().regex(/^[A-Z0-9]{2,8}$/).default("SMR"),
  start_date: z.iso.date(),
  end_date: z.iso.date(),
  page: z.coerce.number().int().min(1).max(50).default(1),
});

/** Laporan historis VAR. Token hanya dipakai server, respons mentah tidak ditulis ke repo. */
export const GET = api(async (req) => {
  await cekPeran(req, ["R1", "R2"]);
  const q = Query.parse(Object.fromEntries(req.nextUrl.searchParams));
  const awal = new Date(`${q.start_date}T00:00:00Z`);
  const akhir = new Date(`${q.end_date}T00:00:00Z`);
  if (akhir < awal || akhir.getTime() - awal.getTime() > 31 * 86_400_000 || akhir > new Date()) {
    throw new GalatServer("VALIDASI", "Rentang tanggal harus 0–31 hari dan tidak boleh di masa depan", "end_date");
  }
  const key = `var:${q.code}:${q.start_date}:${q.end_date}:${q.page}`;
  let cache = await bacaCache(key);
  if (!cache?.segar) {
    const params = new URLSearchParams({ code: q.code, start_date: q.start_date, end_date: q.end_date, page: String(q.page) });
    const data = await magmaFetch(`/api/v2/volcano/var/filter?${params}`, { penting: false });
    await simpanCache(key, data, 900);
    cache = await bacaCache(key);
  }
  if (!cache) throw new GalatServer("SERVER", "Cache VAR belum tersedia");
  return ok({ ...bacaHasilVar(cache.data, q.code), atribusi: bangunAtribusi({ waktuData: cache.diambilPada, segarSampai: cache.segarSampai, simulasi: false }) });
});
