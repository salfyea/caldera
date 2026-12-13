import { describe, expect, it } from "vitest";
import { bacaKrb, sederhanakan, urlKrb, urlKrbMalang } from "./krbPeta";

const poligon = { type: "Polygon", coordinates: [[[112.9, -8.1], [113, -8.1], [113, -8.2], [112.9, -8.1]]] };

describe("peta KRB BIG (data fiktif)", () => {
  it("menerima zona 1 sampai 3, urut, dengan teks apa adanya", () => {
    const hasil = bacaKrb({ features: [
      { geometry: poligon, properties: { indga: "3", remark: "  contoh tiga  ", thterbit: "1996" } },
      { geometry: poligon, properties: { indga: 1, remark: "contoh satu", thterbit: 1996 } },
      { geometry: poligon, properties: { indga: "9" } },
      { geometry: { type: "Point", coordinates: [] }, properties: { indga: 2 } },
    ] });
    expect(hasil.map((z) => z.properties.zona)).toEqual([1, 3]);
    expect(hasil[1].properties.keterangan).toBe("  contoh tiga  ");
    expect(hasil.map((z) => z.properties.terbit)).toEqual(["1996", "1996"]);
    expect(bacaKrb({ error: { code: 499 } })).toEqual([]);
  });
  it("tidak membiarkan nama gunung menyisipkan isi query", () => {
    expect(new URL(urlKrb("Semeru' OR 1=1 --")).searchParams.get("where")).toBe("namobj='SEMERU OR'");
  });
  it("membaca kolom huruf besar dari geoportal Malang", () => {
    const [z] = bacaKrb({ features: [{ geometry: poligon, properties: { INDGA: "2", REMARK: "contoh", THTERBIT: "1996" } }] });
    expect(z.properties).toEqual({ zona: 2, keterangan: "contoh", terbit: "1996" });
    expect(new URL(urlKrbMalang("Semeru'%")).searchParams.get("CQL_FILTER")).toBe("NAMOBJ ILIKE '%SEMERU%'");
  });
  it("membuang titik yang hampir segaris tanpa mengubah ujungnya", () => {
    const garis: [number, number][] = [[0, 0], [1, 0.00001], [2, 0], [3, 1], [4, 0], [0, 0]];
    expect(sederhanakan(garis, 0.001)).toEqual([[0, 0], [2, 0], [3, 1], [4, 0], [0, 0]]);
  });
});
