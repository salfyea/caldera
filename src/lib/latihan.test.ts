import { beforeEach, describe, expect, it } from "vitest";
import { resetData } from "../test/data";
import { db } from "./db";
import { kejadianAktifDusun } from "./domain";
import { latihanAktif, mulaiLatihan, raporLatihan, selesaiLatihan } from "./latihan";
import { catatTanda } from "./sms/proses";

describe("latihan (PRA-05)", () => {
  beforeEach(resetData);

  it("hanya mengirim ke kepala dusun, tidak mengganggu warga, dan tercatat di rapor", async () => {
    const { kejadian, terkirim } = await mulaiLatihan();
    expect(terkirim).toBeGreaterThan(0);
    expect(await db.notifikasi.count({ where: { kejadianId: kejadian.id, penerimaJenis: "DUSUN" } })).toBe(0);
    const semua = await db.notifikasi.findMany({ where: { kejadianId: kejadian.id } });
    expect(semua.every((n) => n.judul.startsWith("UJI"))).toBe(true);

    const kirim = await db.lini.findFirstOrThrow({ where: { kejadianId: kejadian.id, jenis: "SMS_TERKIRIM" } });
    expect(await kejadianAktifDusun(kirim.dusunKode!)).toBeNull();
    await expect(mulaiLatihan()).rejects.toThrow(/masih berjalan/);

    await catatTanda(kejadian.id, kirim.dusunKode!, kirim.kontakId!, "DITERIMA", "WEB");
    const [rapor] = await raporLatihan();
    expect(rapor.menjawab).toBe(1);

    await selesaiLatihan();
    expect(await latihanAktif()).toBeNull();
  });
});
