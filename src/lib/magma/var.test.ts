import { describe, expect, it } from "vitest";
import { bacaHasilVar } from "./var";

describe("pemetaan VAR dari bentuk dokumentasi publik", () => {
  it("mengambil field yang diperlukan dan menjaga teks rekomendasi persis", () => {
    const teks = "  Rekomendasi fiktif.\nBaris kedua.  ";
    const hasil = bacaHasilVar({
      data: [{
        gunung_api: { code: "SMR", nama: "Semeru", status: 4 },
        laporan_terakhir: { noticenumber: "CONTOH-001", tanggal: "2025-11-19", rekomendasi: teks },
        url: "https://contoh.test/api/var/CONTOH-001",
        share: { url: "https://contoh.test/laporan/CONTOH-001" },
      }], current_page: 1, last_page: 1, total: 1,
    }, "SMR");
    expect(hasil.laporan).toEqual([{
      namaGunung: "Semeru", kodeGunung: "SMR", tanggal: "2025-11-19", periodeLaporan: null,
      nomorLaporan: "CONTOH-001", levelAktivitas: 4, rekomendasiResmi: teks,
      tautanSumber: "https://contoh.test/laporan/CONTOH-001",
    }]);
  });

  it("membaca periode dari deskripsi resmi dan menyaring tanggal arsip", () => {
    const laporan = (tanggal: string, nomor: string) => ({
      gunung_api: { code: "SMR", nama: "Semeru", status: 4 },
      laporan_terakhir: { noticenumber: nomor, tanggal, rekomendasi: `teks ${nomor}` },
      url: `https://contoh.test/${nomor}`,
      share: { url: `https://contoh.test/laporan/${nomor}`, description: `Laporan 6 Jam. Tanggal ${tanggal} pukul 06:00-12:00 WIB.` },
    });
    const hasil = bacaHasilVar({ data: [laporan("2025-11-19", "A"), laporan("2025-11-21", "B")], current_page: 1, last_page: 1, total: 2 }, "SMR", { awal: "2025-11-18", akhir: "2025-11-20", arsip: true });
    expect(hasil.total).toBe(1);
    expect(hasil.laporan[0].periodeLaporan).toBe("06:00-12:00 WIB");
    expect(hasil.laporan.map((x) => x.tanggal)).toEqual(["2025-11-19"]);
  });
});
