import { describe, expect, it } from "vitest";
import { namaTitik } from "./namaTitik";

const dusun = [{ nama: "Dusun Cempaka (fiktif)", lat: -8.1683112, lng: 113.0125972 }];

describe("namaTitik", () => {
  it("memakai nama asli bila ada", () => {
    expect(namaTitik("Masjid Al Amin", -8.1, 113, dusun)).toBe("Masjid Al Amin");
  });
  it("mengganti kode dengan posisi terhadap dusun terdekat", () => {
    expect(namaTitik("Fasilitas POI0001", -8.1647328, 113.0137844, dusun)).toBe("Lokasi 400 m utara Dusun Cempaka");
    expect(namaTitik("Fasilitas POI0045", -8.1682, 113.0126, dusun)).toBe("Lokasi di Dusun Cempaka");
  });
});
