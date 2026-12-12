import { expect, it } from "vitest";
import { tanggalJamWib } from "./waktu";

it("tanggal mengikuti WIB saat lewat tengah malam", () => {
  expect(tanggalJamWib("2026-12-12T18:31:00Z")).toBe("13 Des 2026 01.31 WIB");
});
