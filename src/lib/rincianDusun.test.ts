import { describe, expect, it } from "vitest";
import { rincianDusun } from "./rincianDusun";

const t = (m: number) => new Date(Date.UTC(2026, 11, 13, 0, m)).toISOString();
const dasar = { kode: "DSN01", bacaWarga: 0, petugasDikirim: false, kini: Date.parse(t(10)) };

describe("rincianDusun", () => {
  it("menghitung waktu jawab dari kabar dikirim", () => {
    const r = rincianDusun({ ...dasar, status: "DITERIMA", lini: [{ jenis: "SMS_TERKIRIM", dusun: "DSN01", waktu: t(0) }, { jenis: "DITERIMA", dusun: "DSN01", waktu: t(2) }] });
    expect(r.jawabMs).toBe(120_000);
    expect(r.tungguMs).toBeNull();
    expect(r.ringkas).toContain("2 menit");
  });
  it("menandai dusun diam dan tidak memakai baris dusun lain", () => {
    const r = rincianDusun({ ...dasar, status: "DIAM", lini: [{ jenis: "SMS_TERKIRIM", dusun: "DSN01", waktu: t(0) }, { jenis: "ESKALASI_BPBD_DIAM", dusun: "DSN01", waktu: t(6) }, { jenis: "DITERIMA", dusun: "DSN02", waktu: t(1) }] });
    expect(r.tungguMs).toBe(600_000);
    expect(r.ringkas).toContain("datangi");
    expect(r.langkah.find((l) => l.nama === "Kepala dusun menerima")?.keadaan).toBe("perlu");
  });
  it("menyebut kabar belum dikirim", () => {
    expect(rincianDusun({ ...dasar, status: "BELUM_DIKIRIM", lini: [] }).ringkas).toBe("Kabar belum dikirim ke dusun ini.");
  });
});
