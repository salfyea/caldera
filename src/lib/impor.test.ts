import { describe, expect, it } from "vitest";
import { periksaCsv } from "./impor";

const KEPALA = "kode,nama,lat,lng,jumlah_rumah,urutan_kirim";

describe("periksaCsv (PRA-01)", () => {
  it("menerima baris benar dan menolak baris salah dengan nomor barisnya", () => {
    const h = periksaCsv(`${KEPALA}\nDSN01,Dusun A (fiktif),-8.17,113.01,43,1\nDSN02,Dusun B (fiktif),-8.17,113.01,banyak,2\nDSN01,Dusun C (fiktif),-8.17,113.01,4,3`);
    expect(h.jenis).toBe("dusun");
    expect(h.sah).toHaveLength(1);
    expect(h.ditolak.map((d) => d.baris)).toEqual([3, 4]);
  });
  it("mengenali CSV kontak dan menolak nomor salah", () => {
    const h = periksaCsv("dusun_kode,peran,nama,nomor,urutan\nDSN01,R4,Contoh (fiktif),+620000000000,1\nDSN01,R5,Contoh (fiktif),abc,2");
    expect(h.jenis).toBe("kontak");
    expect(h.sah).toHaveLength(1);
    expect(h.ditolak[0]).toMatchObject({ baris: 3 });
  });
  it("menolak berkas tanpa kolom wajib", () => {
    expect(() => periksaCsv("kode,nama\nDSN01,A")).toThrow(/Kolom wajib/);
  });
});
