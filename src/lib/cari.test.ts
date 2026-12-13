import { describe, expect, it } from "vitest";
import { nomorDusun, tautanAplikasi } from "./cari";

describe("sambungan ke CALDERA Cari", () => {
  it("menerjemahkan kode dusun ke nomor aplikasi", () => {
    expect(nomorDusun("DSN01")).toBe(1);
    expect(nomorDusun("DSN12")).toBe(12);
    expect(nomorDusun("DSN13")).toBe(0);
    expect(nomorDusun(undefined)).toBe(0);
  });
  it("membentuk tautan intent dengan cadangan ke halaman panduan", () => {
    const t = tautanAplikasi("warga", "https://contoh.test", "DSN02");
    expect(t.startsWith("intent://warga?dusun=2#Intent;scheme=calderacari;package=id.caldera.cari;")).toBe(true);
    expect(t).toContain(encodeURIComponent("https://contoh.test/cari?belum=1"));
    expect(tautanAplikasi("tim", "https://contoh.test", "DSN02").startsWith("intent://tim#Intent")).toBe(true);
  });
});
