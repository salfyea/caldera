import { describe, expect, it } from "vitest";
import { alasanPrioritas, urutkanPrioritas, type BahanPrioritas } from "./prioritas";

const d = (kode: string, x: Partial<BahanPrioritas> = {}): BahanPrioritas => ({ kode, jumlahRumah: 40, paketTiba: 0, paketMenunggu: 0, tolong: 0, belumLapor: 0, ...x });

describe("prioritas penerima bantuan", () => {
  it("mendahulukan permintaan tolong, lalu cakupan paket paling kecil", () => {
    const urut = urutkanPrioritas([d("A", { paketTiba: 40 }), d("B"), d("C", { paketTiba: 10 }), d("D", { paketTiba: 40, tolong: 1 })]);
    expect(urut.map((x) => x.kode)).toEqual(["D", "B", "C", "A"]);
  });

  it("menyebut alasannya", () => {
    expect(alasanPrioritas(d("A", { tolong: 2, paketMenunggu: 5 }))).toEqual(["2 warga minta tolong", "belum ada paket tiba", "5 paket menunggu konfirmasi"]);
    expect(alasanPrioritas(d("A", { paketTiba: 10, belumLapor: 3 }))).toEqual(["baru 10 paket untuk 40 rumah", "3 warga terdaftar belum lapor"]);
  });
});
