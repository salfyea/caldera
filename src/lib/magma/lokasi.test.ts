import { describe, expect, it } from "vitest";
import { bacaLabelKrb } from "./lokasi";

describe("label zona KRB dari my-location", () => {
  it("memakai teks MAGMA apa adanya", () => {
    expect(bacaLabelKrb({ success: true, data: { volcano: { namobj: "CONTOH", remark: "teks zona fiktif" } } })).toBe("CONTOH: teks zona fiktif");
  });
  it("tanpa zona gunung api menjadi null", () => {
    expect(bacaLabelKrb({ success: true, data: { volcano: null } })).toBeNull();
  });
  it("menolak bentuk yang tidak dikenal", () => {
    expect(() => bacaLabelKrb({ success: false })).toThrow();
  });
});
