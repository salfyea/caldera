import { describe, expect, it } from "vitest";
import { rapikanNomor } from "./nomorHp";

describe("nomor HP (contoh fiktif)", () => {
  it("menyeragamkan penulisan", () => {
    expect(rapikanNomor("+62 800-0000-0001")).toBe("080000000001");
    expect(rapikanNomor("+62 812-0000-0001")).toBe("081200000001");
    expect(rapikanNomor("0812 0000 0001")).toBe("081200000001");
  });
  it("menolak yang bukan nomor HP", () => {
    for (const x of ["", "12345", "0217000000", "08abc", "0812000000000000"]) expect(rapikanNomor(x)).toBeNull();
  });
});
