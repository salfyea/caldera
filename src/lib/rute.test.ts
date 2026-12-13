import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { arahAwal, cariRute, jarakM, ruasTertutup, type Graf, type Titik } from "./rute";

// Persegi kecil: jalan langsung di bawah, jalan memutar lewat atas.
const g: Graf = {
  n: [[113, -8], [113.002, -8], [113, -7.999], [113.002, -7.999]],
  e: [[0, 1, 220, []], [0, 2, 111, []], [2, 3, 220, []], [3, 1, 111, []]],
};
const dari: Titik = [113.0001, -8];
const ke: Titik = [113.0019, -8];

describe("rute jalan kaki", () => {
  it("memilih jalan terpendek", () => {
    const r = cariRute(g, dari, ke)!;
    expect(r.meter).toBeCloseTo(198, -1);
    expect(arahAwal(r.garis)).toBe("timur");
  });
  it("memutar bila ruas ditutup petugas", () => {
    const tutup = ruasTertutup(g, [[[113.0008, -8], [113.0012, -8]]]);
    expect([...tutup]).toEqual([0]);
    const r = cariRute(g, dari, ke, tutup)!;
    expect(r.meter).toBeGreaterThan(400);
    expect(Math.max(...r.garis.map((p) => p[1]))).toBeCloseTo(-7.999, 4);
  });
  it("garisnya tersambung di jaringan asli Sumberwuluh", () => {
    const asli: Graf = JSON.parse(fs.readFileSync("public/rute/jalan.json", "utf-8"));
    const r = cariRute(asli, [113.0165506, -8.1576461], [113.0125972, -8.1683112])!;
    expect(r.meter).toBeGreaterThan(jarakM([113.0165506, -8.1576461], [113.0125972, -8.1683112]) - 150);
    for (let i = 1; i < r.garis.length; i++) expect(jarakM(r.garis[i - 1], r.garis[i])).toBeLessThan(600);
    const panjang = r.garis.slice(1).reduce((n, p, i) => n + jarakM(r.garis[i], p), 0);
    expect(Math.abs(panjang - r.meter)).toBeLessThan(Math.max(60, r.meter * 0.03));
  });
});
