import { z } from "zod";

// Bentuk respons VAR dari dokumentasi Postman publik. Teks rekomendasi dikembalikan persis,
// tanpa trim, parafrasa, atau penambahan instruksi.
const Laporan = z.object({
  gunung_api: z.object({ code: z.string(), nama: z.string(), status: z.number().int().min(1).max(4) }),
  laporan_terakhir: z.object({
    noticenumber: z.string(),
    tanggal: z.string(),
    rekomendasi: z.string(),
    periode: z.string().optional(),
  }),
  url: z.string(),
  share: z.object({ url: z.url().refine((u) => u.startsWith("https://")) }),
});

const HasilFilter = z.object({ data: z.array(Laporan), current_page: z.number(), last_page: z.number(), total: z.number() });

function ringkas(x: z.infer<typeof Laporan>) {
  return {
    namaGunung: x.gunung_api.nama,
    kodeGunung: x.gunung_api.code,
    tanggal: x.laporan_terakhir.tanggal,
    periodeLaporan: x.laporan_terakhir.periode ?? null,
    nomorLaporan: x.laporan_terakhir.noticenumber,
    levelAktivitas: x.gunung_api.status,
    rekomendasiResmi: x.laporan_terakhir.rekomendasi,
    tautanSumber: x.share.url,
  };
}

export function bacaHasilVar(data: unknown, kode: string) {
  const hasil = HasilFilter.parse(data);
  return {
    laporan: hasil.data.filter((x) => x.gunung_api.code.toUpperCase() === kode.toUpperCase()).map(ringkas),
    halaman: hasil.current_page,
    halamanTerakhir: hasil.last_page,
    total: hasil.total,
  };
}

/** Endpoint /var/:code memakai pagination baru, tetapi item laporannya sama. */
export function bacaVarTerbaru(data: unknown, kode: string) {
  const hasil = z.object({ data: z.array(Laporan) }).parse(data);
  const x = hasil.data.find((r) => r.gunung_api.code.toUpperCase() === kode.toUpperCase());
  return x ? ringkas(x) : null;
}
