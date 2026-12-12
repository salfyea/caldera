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
  share: z.object({ url: z.url().refine((u) => u.startsWith("https://")), description: z.string().optional() }),
});

const HasilFilter = z.object({ data: z.array(Laporan), current_page: z.number(), last_page: z.number(), total: z.number() });

function ringkas(x: z.infer<typeof Laporan>) {
  // Bila field periode tidak ada, pakai periode yang tertulis eksplisit pada deskripsi share resmi.
  const periodeTertulis = x.share.description?.match(/pukul\s+(\d{2}:\d{2}\s*[-–]\s*\d{2}:\d{2}\s*(?:WIB|WITA|WIT))/i)?.[1] ?? null;
  return {
    namaGunung: x.gunung_api.nama,
    kodeGunung: x.gunung_api.code,
    tanggal: x.laporan_terakhir.tanggal,
    periodeLaporan: x.laporan_terakhir.periode ?? periodeTertulis,
    nomorLaporan: x.laporan_terakhir.noticenumber,
    levelAktivitas: x.gunung_api.status,
    rekomendasiResmi: x.laporan_terakhir.rekomendasi,
    tautanSumber: x.share.url,
  };
}

export function bacaHasilVar(data: unknown, kode: string, rentang?: { awal: string; akhir: string; arsip?: boolean }) {
  const hasil = HasilFilter.parse(data);
  const cocok = hasil.data.filter((x) => x.gunung_api.code.toUpperCase() === kode.toUpperCase() && (!rentang || (x.laporan_terakhir.tanggal >= rentang.awal && x.laporan_terakhir.tanggal <= rentang.akhir)));
  return {
    laporan: cocok.map(ringkas),
    halaman: rentang?.arsip ? 1 : hasil.current_page,
    halamanTerakhir: rentang?.arsip ? 1 : hasil.last_page,
    total: rentang?.arsip ? cocok.length : hasil.total,
  };
}

/** Endpoint /var/:code memakai pagination baru, tetapi item laporannya sama. */
export function bacaVarTerbaru(data: unknown, kode: string) {
  const hasil = z.object({ data: z.array(Laporan) }).parse(data);
  const x = hasil.data
    .filter((r) => r.gunung_api.code.toUpperCase() === kode.toUpperCase())
    .sort((a, b) => b.laporan_terakhir.noticenumber.localeCompare(a.laporan_terakhir.noticenumber))[0];
  return x ? ringkas(x) : null;
}
