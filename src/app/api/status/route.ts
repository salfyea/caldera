import { cekPeran } from "@/lib/auth/akses";
import { bangunAtribusi } from "@/lib/atribusi";
import { api, GalatServer, ok } from "@/lib/http";
import { bacaCache } from "@/lib/magma/cache";
import { bacaVarTerbaru } from "@/lib/magma/var";
import { laporanSnapshotTerbaru } from "@/lib/magma/snapshot";

/** SAAT-13: rekomendasi VAR utuh dari cache, tanpa menyusun ulang teks resmi. */
export const GET = api(async (req) => {
  await cekPeran(req, ["R1", "R2", "R3", "R6"]);
  const arsip = await laporanSnapshotTerbaru();
  const st = arsip ? null : await bacaCache("var");
  const gunung = process.env.MAGMA_GUNUNG_DEMO || "Semeru";
  const laporan = arsip?.laporan ?? (st && bacaVarTerbaru(st.data, process.env.MAGMA_KODE_GUNUNG || "SMR"));
  if (!laporan) throw new GalatServer("TIDAK_ADA", "Laporan VAR resmi belum tersedia di cache");
  return ok({
    gunung: { kode: process.env.MAGMA_KODE_GUNUNG ?? "SMR", nama: gunung },
    status: { teksResmi: "", berlakuSejak: laporan.tanggal, levelAktivitas: laporan.levelAktivitas },
    varTerakhir: { teksResmi: "", rekomendasiResmi: laporan.rekomendasiResmi, periode: laporan.periodeLaporan ?? "", nomorLaporan: laporan.nomorLaporan, tanggal: laporan.tanggal },
    tautanSumber: laporan.tautanSumber,
    atribusi: arsip
      ? bangunAtribusi({ waktuData: laporan.tanggal, diambilPada: arsip.diambilPada, simulasi: false, segarSampai: new Date(0) })
      : bangunAtribusi({ waktuData: st!.diambilPada, simulasi: false, segarSampai: st!.segarSampai }),
  });
});
