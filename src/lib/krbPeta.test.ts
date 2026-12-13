import { describe, expect, it } from "vitest";
import { bacaKrb, urlKrb } from "./krbPeta";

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
});
