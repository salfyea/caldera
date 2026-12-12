import { beforeEach, describe, expect, it } from "vitest";
import { db } from "../db";
import { buatKejadian } from "../magma/kejadian";
import { kirimKejadian } from "../sms/proses";
import { resetData } from "../../test/data";
import { prosesPengiriman } from "./kirim";

const TEKS = "REKOMENDASI RESMI CONTOH UNTUK UJI SAJA";
describe("notifikasi beberapa kanal", () => {
  beforeEach(resetData);
  it("menyimpan inbox, SMS dan status email/WA simulasi tanpa mengirim nyata", async () => {
    const c = await db.kontak.findFirstOrThrow({ where: { dusunKode: "DSN01", peran: "R4" } });
    await db.kontak.update({ where: { id: c.id }, data: { email: "uji@example.com", waOptIn: true } });
    const { kejadian } = await buatKejadian({ sumber: "simulasi", idSumber: "multi", teksResmi: TEKS, status: "SIMULASI" });
    await kirimKejadian(kejadian.id, ["DSN01"]);
    const n = await db.notifikasi.findFirstOrThrow({ where: { penerimaId: c.id } });
    expect(n.teks).toBe(TEKS);
    await prosesPengiriman();
    const rows = await db.pengirimanNotifikasi.findMany({ where: { notifikasiId: n.id } });
    expect(Object.fromEntries(rows.map((r) => [r.kanal, r.status]))).toEqual({ PUSH: "WAITING", SMS: "SIMULATED", EMAIL: "SIMULATED", WHATSAPP: "SIMULATED" });
    await prosesPengiriman();
    expect(await db.pengirimanNotifikasi.count({ where: { notifikasiId: n.id } })).toBe(4);
  });
});
