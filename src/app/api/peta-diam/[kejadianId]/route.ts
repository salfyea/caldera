import { cekPeran } from "@/lib/auth/akses";
import { db } from "@/lib/db";
import { detakTanpaWorker } from "@/lib/detak";
import { atribusiKejadian } from "@/lib/domain";
import { api, GalatServer, ok } from "@/lib/http";

type Status = "BELUM_DIKIRIM" | "DITERIMA" | "DIUMUMKAN" | "DIAM";

/** SAAT-11. Warna = status tanda terima, bukan status gunung. `aktif` = kejadian terbaru. */
export const GET = api(async (req, ctx: { params: Promise<{ kejadianId: string }> }) => {
  await cekPeran(req, ["R1", "R2"]);
  detakTanpaWorker();
  const { kejadianId } = await ctx.params;
  const k = kejadianId === "aktif"
    ? await db.kejadian.findFirst({ where: { status: { in: ["ACTUAL", "SIMULASI"] } }, orderBy: { dibuatPada: "desc" } })
    : await db.kejadian.findUnique({ where: { id: kejadianId } });
  if (!k) throw new GalatServer("TIDAK_ADA", "Belum ada kejadian");
  const dusun = await db.dusun.findMany({ orderBy: { urutanKirim: "asc" } });
  const tanda = await db.tandaTerima.findMany({ where: { kejadianId: k.id } });
  const esk = await db.eskalasi.findMany({ where: { kejadianId: k.id, tahap: 3 } });
  const baca = await db.bacaWarga.groupBy({ by: ["dusunKode"], where: { kejadianId: k.id, jenis: "BACA" }, _count: { _all: true } });
  const manual = await db.isianManual.findMany({ where: { kejadianId: k.id }, orderBy: { waktu: "asc" } });
  return ok({
    type: "FeatureCollection",
    features: dusun.map((d) => {
      const t = tanda.filter((x) => x.dusunKode === d.kode);
      const e = esk.find((x) => x.dusunKode === d.kode);
      const status: Status = t.some((x) => x.jenis === "DIUMUMKAN") ? "DIUMUMKAN" : t.length ? "DITERIMA" : e ? "DIAM" : "BELUM_DIKIRIM";
      const n = Math.min(baca.find((b) => b.dusunKode === d.kode)?._count._all ?? 0, d.jumlahRumah);
      const m = manual.filter((x) => x.dusunKode === d.kode).at(-1)?.jumlahRumah ?? 0;
      return {
        type: "Feature" as const,
        geometry: { type: "Point" as const, coordinates: [d.lng, d.lat] as [number, number] },
        properties: {
          kode: d.kode, nama: d.nama, status, urutanKirim: d.urutanKirim, diAreaCap: d.diAreaCap,
          labelKrb: d.labelKrb ?? "", jumlahRumah: d.jumlahRumah,
          bacaWarga: n > 0 && n < 3 ? "<3" : n, isianManual: m,
          perluDidatangi: !!e && status === "DIAM", petugasDikirim: e?.petugasDikirim ?? false,
        },
      };
    }),
    atribusi: atribusiKejadian(k),
  });
});
