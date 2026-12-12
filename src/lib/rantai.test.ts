import { beforeEach, describe, expect, it } from "vitest";
import { prosesEskalasi } from "./eskalasi";
import { db } from "./db";
import { buatKejadian } from "./magma/kejadian";
import { terkirimSimulasi } from "./sms/gateway";
import { eskalasiSms, kirimKejadian, kirimUji, prosesBalasan } from "./sms/proses";
import { parseBalasan } from "./sms/parse";
import { formatSmsKejadian } from "./sms/format";
import { buatUndangan, validasiToken } from "./auth/undangan";
import { bacaSesi, buatSesi } from "./auth/sesi";
import { resetData } from "../test/data";
import { pakaiKuota, KuotaHabis } from "./magma/quota";

const TEKS = "<TEKS RESMI CONTOH, FIKTIF>";

describe("parse balasan", () => {
  it("toleran huruf besar dan tanda baca", () => {
    expect(parseBalasan("ya kq7m")).toEqual({ jenis: "DITERIMA", kode: "KQ7M" });
    expect(parseBalasan(" SUDAH, KQ7M. ")).toEqual({ jenis: "DIUMUMKAN", kode: "KQ7M" });
    expect(parseBalasan("YA")).toEqual({ jenis: "DITERIMA" });
    expect(parseBalasan("mungkin nanti ya")).toBeNull();
  });
});

describe("format SMS", () => {
  it("teks resmi tidak dipotong dan ada atribusi", () => {
    const panjang = "A".repeat(2000);
    const s = formatSmsKejadian({ kode: "KQ7M", teksResmi: panjang, waktuData: new Date(), status: "SIMULASI", tautan: "http://x" });
    expect(s).toContain(panjang);
    expect(s.startsWith("SIMULASI, BUKAN STATUS RESMI")).toBe(true);
    expect(s).toContain("CALDERA bukan kanal peringatan resmi PVMBG");
  });
});

describe("kejadian", () => {
  beforeEach(resetData);
  it("data sama tidak membentuk kejadian ganda; sha256 dari teks utuh", async () => {
    const a = await buatKejadian({ sumber: "status-date", teksResmi: TEKS, idSumber: "1", status: "ACTUAL" });
    const b = await buatKejadian({ sumber: "status-date", teksResmi: TEKS, idSumber: "1", status: "ACTUAL" });
    expect(a.baru).toBe(true);
    expect(b.baru).toBe(false);
    expect(await db.kejadian.count()).toBe(1);
    expect(a.kejadian.kode).toMatch(/^[ACDEFGHJKMNPQRTUVWXY]{4}$/);
    expect(a.kejadian.sha256).toHaveLength(64);
  });
});

describe("rantai SMS + eskalasi", () => {
  beforeEach(async () => {
    await resetData();
    terkirimSimulasi.length = 0;
  });

  it("kirim, balasan YA/SUDAH dari nomor terdaftar, nomor lain diabaikan", async () => {
    const { kejadian } = await buatKejadian({ sumber: "simulasi", teksResmi: TEKS, idSumber: "s", status: "SIMULASI" });
    expect(await kirimKejadian(kejadian.id, ["DSN01"])).toBe(1);
    expect(terkirimSimulasi).toHaveLength(1);
    expect(terkirimSimulasi[0].teks).toContain(TEKS);
    await prosesBalasan({ sender: "+628000000011", message: `YA ${kejadian.kode}` });
    expect(await db.tandaTerima.count({ where: { jenis: "DITERIMA" } })).toBe(1);
    await prosesBalasan({ sender: "081234567890", message: `SUDAH ${kejadian.kode}` });
    expect(await db.tandaTerima.count()).toBe(1); // nomor tak terdaftar
    expect(await db.lini.count({ where: { jenis: "SMS_TIDAK_DIKENAL" } })).toBe(1);
    await prosesBalasan({ sender: "+628000000011", message: `SUDAH ${kejadian.kode}` });
    await prosesBalasan({ sender: "+628000000011", message: `SUDAH ${kejadian.kode}` }); // idempoten
    expect(await db.tandaTerima.count()).toBe(2);
  });

  it("eskalasi: menit 3 ke cadangan sekali, menit 6 DIAM; berhenti kalau menjawab", async () => {
    const { kejadian } = await buatKejadian({ sumber: "simulasi", teksResmi: TEKS, idSumber: "e", status: "SIMULASI" });
    await kirimKejadian(kejadian.id);
    const t0 = (await db.lini.findFirst({ where: { jenis: "SMS_TERKIRIM" }, orderBy: { waktu: "asc" } }))!.waktu.getTime();
    const awal = terkirimSimulasi.length;
    await prosesEskalasi(new Date(t0 + 2 * 60_000));
    expect(terkirimSimulasi.length).toBe(awal);
    await prosesBalasan({ sender: "+628000000021", message: `YA ${kejadian.kode}` }); // DSN02 menjawab
    await prosesEskalasi(new Date(t0 + 3.5 * 60_000));
    await prosesEskalasi(new Date(t0 + 3.6 * 60_000)); // tick dua kali, tidak ganda
    expect(await db.eskalasi.count({ where: { tahap: 2 } })).toBe(1);
    expect(await db.eskalasi.findFirst({ where: { tahap: 2, dusunKode: "DSN02" } })).toBeNull();
    await prosesEskalasi(new Date(t0 + 6.5 * 60_000));
    expect(await db.eskalasi.count({ where: { tahap: 3 } })).toBe(1);
    expect((await db.eskalasi.findFirstOrThrow({ where: { tahap: 3 } })).dusunKode).toBe("DSN01");
  });

  it("uji: balasan YA dalam 5 menit meluluskan kontak", async () => {
    const { kejadian } = await buatKejadian({ sumber: "uji", teksResmi: "uji", idSumber: "u", status: "EXERCISE" });
    await kirimUji(["DSN01"], async () => kejadian);
    await prosesBalasan({ sender: "+628000000011", message: `YA ${kejadian.kode}` });
    expect((await db.kontak.findFirstOrThrow({ where: { nomor: "+628000000011" } })).lulusUji).toBe(true);
  });

  it("menolak kode dari kontak yang belum mendapat SMS; cadangan baru boleh setelah eskalasi", async () => {
    const { kejadian } = await buatKejadian({ sumber: "simulasi", teksResmi: TEKS, idSumber: "hak", status: "SIMULASI" });
    await kirimKejadian(kejadian.id, ["DSN01"]);
    await prosesBalasan({ sender: "+628000000021", message: `YA ${kejadian.kode}` });
    await prosesBalasan({ sender: "+628010000011", message: `YA ${kejadian.kode}` });
    expect(await db.tandaTerima.count()).toBe(0);
    await eskalasiSms("DSN01", kejadian.id);
    await prosesBalasan({ sender: "+628010000011", message: `YA ${kejadian.kode}` });
    expect(await db.tandaTerima.count()).toBe(1);
  });

  it("mengulang kiriman hanya untuk kontak yang belum terkirim", async () => {
    const { kejadian } = await buatKejadian({ sumber: "simulasi", teksResmi: TEKS, idSumber: "ulang", status: "SIMULASI" });
    expect(await kirimKejadian(kejadian.id, ["DSN01"])).toBe(1);
    expect(await kirimKejadian(kejadian.id, ["DSN01"])).toBe(0);
    await db.kontak.create({ data: { dusunKode: "DSN01", peran: "R6", nama: "Relawan", nomor: "+628020000011", urutan: 3 } });
    expect(await kirimKejadian(kejadian.id, ["DSN01"])).toBe(1);
    expect(terkirimSimulasi).toHaveLength(2);
  });
});

describe("token undangan", () => {
  beforeEach(resetData);
  it("hanya sha256 di DB; kedaluwarsa dan token acak ditolak", async () => {
    const k = await db.kontak.findFirstOrThrow({ where: { dusunKode: "DSN01", peran: "R4" } });
    const token = await buatUndangan(k.id);
    expect((await validasiToken(token))?.dusunKode).toBe("DSN01");
    expect(await db.undangan.count({ where: { tokenHash: token } })).toBe(0);
    expect(await validasiToken("acak")).toBeNull();
    await db.undangan.updateMany({ data: { kedaluwarsa: new Date(Date.now() - 1000) } });
    expect(await validasiToken(token)).toBeNull();
  });
});

describe("sesi", () => {
  it("cookie bertanda tangan; dirusak ditolak", async () => {
    const c = await buatSesi({ id: "a", peran: "R2", nama: "N" });
    expect((await bacaSesi(c))?.peran).toBe("R2");
    expect(await bacaSesi(c.slice(0, -2) + "xx")).toBeNull();
    expect(await bacaSesi("sampah")).toBeNull();
  });
});

describe("kuota", () => {
  beforeEach(resetData);
  it("tidak pernah lewat 50 per menit", async () => {
    const t = new Date("2026-12-12T03:00:30Z");
    for (let i = 0; i < 50; i++) await pakaiKuota(true, t);
    await expect(pakaiKuota(true, t)).rejects.toBeInstanceOf(KuotaHabis);
  });
});

import { ekstrakStatus, ekstrakVen } from "./magma/ekstrak";

describe("pemetaan respons MAGMA v2 (bentuk dari dokumentasi publik, data fiktif)", () => {
  const status = { url: "x", latest: [{ level: 1, status: "Normal", jumlah: 0, daftar_gunungapi: [] }, { level: 4, status: "Awas", jumlah: 1, daftar_gunungapi: [{ name: "Semeru", date: "2025-11-19" }] }] };
  it("status-date: gunung demo ketemu, gunung lain tidak", () => {
    expect(ekstrakStatus(status, "semeru")).toEqual({ teks: "Semeru: Level 4 (Awas), berlaku sejak 2025-11-19", id: "4|2025-11-19", teksUtuh: false });
    expect(ekstrakStatus(status, "Merapi")).toBeNull();
    expect(ekstrakStatus({ aneh: 1 }, "Semeru")).toBeNull();
  });
  it("ven/latest: hanya untuk gunung demo", () => {
    const ven = { success: true, data: { id: "u1", code_ga: "SMR", nama_gunung_api: "Semeru", local_datetime: "2025-11-19 10:00", time_zone: "WIB" } };
    expect(ekstrakVen(ven, "Semeru")?.id).toBe("u1");
    expect(ekstrakVen(ven, "SMR")?.teks).toContain("Semeru");
    expect(ekstrakVen(ven, "Merapi")).toBeNull();
  });
});

describe("SMS simulasi tersimpan untuk dasbor", () => {
  beforeEach(resetData);
  it("kirimKejadian menulis SMS_SIMULASI dengan nomor tersamar", async () => {
    const { kejadian } = await buatKejadian({ sumber: "simulasi", teksResmi: TEKS, idSumber: "sim", status: "SIMULASI" });
    await kirimKejadian(kejadian.id, ["DSN01"]);
    const l = await db.lini.findFirstOrThrow({ where: { jenis: "SMS_SIMULASI" } });
    expect(l.keterangan).toContain(TEKS);
    expect(l.keterangan).not.toContain("+628000000011");
    expect(l.keterangan).not.toContain("http://uji.local/k/");
    expect(l.dusunKode).toBe("DSN01");
  });
});
