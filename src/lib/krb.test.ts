import { describe, expect, it } from "vitest";
import { teksKrbTitik } from "./krb";

describe("teksKrbTitik", () => {
  it("membedakan belum diperiksa, tanpa data, dan ada label; tidak pernah menulis aman sebagai hasil", () => {
    expect(teksKrbTitik(null)).toContain("belum berhasil diperiksa");
    expect(teksKrbTitik({ label: null, diperiksaPada: "2025-11-19T00:00:00Z" })).toContain("bukan berarti aman");
    expect(teksKrbTitik({ label: "Zona contoh: keterangan contoh", diperiksaPada: "2025-11-19T00:00:00Z" })).toBe("Zona KRB (MAGMA): Zona contoh: keterangan contoh");
  });
});
