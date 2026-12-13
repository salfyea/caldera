import { describe, expect, it } from "vitest";
import { susunRapor, tengah, type CatatanLatihan } from "./rapor";

const t = (d: number) => new Date(Date.UTC(2026, 11, 13, 0, 0, d)).toISOString();
const latihan = (id: string, jawab: number): CatatanLatihan => ({
  id, kode: id, dibuatPada: t(0),
  kirim: [{ dusun: "DSN01", waktu: t(0) }, { dusun: "DSN02", waktu: t(0) }],
  tanda: [{ dusun: "DSN01", jenis: "DITERIMA", waktu: t(jawab) }],
});

describe("susunRapor", () => {
  it("menghitung waktu jawab dan selisih dengan latihan sebelumnya", () => {
    const [baru, lama] = susunRapor([latihan("B", 30), latihan("A", 50)], [{ kode: "DSN01", nama: "A" }, { kode: "DSN02", nama: "B" }]);
    expect(baru.baris[0]).toMatchObject({ terima: 30, selisih: -20, umum: null });
    expect(baru.baris[1]).toMatchObject({ terima: null, selisih: null });
    expect(baru.menjawab).toBe(1);
    expect(lama.baris[0].selisih).toBeNull();
  });
  it("mengambil nilai tengah", () => {
    expect(tengah([])).toBeNull();
    expect(tengah([9, 1, 5])).toBe(5);
    expect(tengah([1, 3])).toBe(2);
  });
});
