import { z } from "zod";
import { cekPeran } from "@/lib/auth/akses";
import { bangunAtribusi } from "@/lib/atribusi";
import { api, GalatServer, ok } from "@/lib/http";
import { bacaCache, simpanCache } from "@/lib/magma/cache";
import { magmaFetch } from "@/lib/magma/client";
import { bacaHasilVar } from "@/lib/magma/var";
import { bacaSnapshotVar } from "@/lib/magma/snapshot";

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
  const snapshot = await bacaSnapshotVar();
  if (snapshot) {
    if (q.page !== 1) throw new GalatServer("VALIDASI", "Arsip lokal hanya memiliki satu halaman", "page");
    const hasil = bacaHasilVar(snapshot.data, q.code, { awal: q.start_date, akhir: q.end_date, arsip: true });
    return ok({ ...hasil, atribusi: bangunAtribusi({ waktuData: hasil.laporan.at(0)?.tanggal ?? q.end_date, diambilPada: snapshot.diambilPada, segarSampai: new Date(0), simulasi: false }), arsipLokal: true });
  }
  // Mode arsip berarti tidak pernah memanggil MAGMA, juga saat berkas arsipnya tidak ada di server ini.
  if (process.env.MAGMA_OFFLINE_SNAPSHOT) throw new GalatServer("TIDAK_ADA", "Arsip VAR tidak tersedia di server ini");
  const key = `var:${q.code}:${q.start_date}:${q.end_date}:${q.page}`;
  let cache = await bacaCache(key);
  if (!cache?.segar) {
    const params = new URLSearchParams({ code: q.code, start_date: q.start_date, end_date: q.end_date, page: String(q.page) });
    try {
      const data = await magmaFetch(`/api/v2/volcano/var/filter?${params}`, { penting: false });
      await simpanCache(key, data, 900);
      cache = await bacaCache(key);
    } catch (e) {
      // MAGMA tidak bisa dihubungi: tampilkan simpanan lama (ditandai belum diperbarui) bila ada.
      if (!cache) throw e;
    }
  }
  if (!cache) throw new GalatServer("SERVER", "Cache VAR belum tersedia");
  return ok({ ...bacaHasilVar(cache.data, q.code, { awal: q.start_date, akhir: q.end_date }), atribusi: bangunAtribusi({ waktuData: cache.diambilPada, segarSampai: cache.segarSampai, simulasi: false }) });
});
