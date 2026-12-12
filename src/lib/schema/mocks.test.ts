import { describe, expect, it } from "vitest";
import * as S from "./index";
import login from "@/mocks/login.json";
import status from "@/mocks/status.json";
import kejadian from "@/mocks/kejadian.json";
import kades from "@/mocks/kades.json";
import kadesKosong from "@/mocks/kades-kosong.json";
import tanda from "@/mocks/tanda.json";
import isian from "@/mocks/isian-manual.json";
import peta from "@/mocks/peta-diam.json";
import warga from "@/mocks/warga.json";
import wargaKosong from "@/mocks/warga-tanpa-titik.json";
import baca from "@/mocks/baca.json";
import ruas from "@/mocks/ruas.json";
import opsi from "@/mocks/opsi-titik.json";
import dropping from "@/mocks/dropping.json";
import konfirmasi from "@/mocks/dropping-konfirmasi.json";

describe("mock sesuai skema Zod (B5)", () => {
  it("respons", () => {
    S.LoginRes.parse(login);
    S.StatusRes.parse(status);
    S.KejadianRes.parse(kejadian);
    S.KadesRes.parse(kades);
    S.KadesRes.parse(kadesKosong);
    S.TandaRes.parse(tanda.res);
    S.PetaDiamRes.parse(peta);
    S.WargaRes.parse(warga);
    S.WargaRes.parse(wargaKosong);
    S.RuasRes.parse(ruas);
    S.OpsiTitikRes.parse(opsi);
    S.DroppingRes.parse(dropping.res);
    S.KonfirmasiRes.parse(konfirmasi.res);
  });
  it("permintaan", () => {
    S.TandaReq.parse(tanda.req);
    S.IsianManualReq.parse(isian.req);
    S.BacaReq.parse(baca.req);
    S.DroppingReq.parse(dropping.req);
    S.KonfirmasiReq.parse(konfirmasi.req);
  });
  it("peta diam: 12 dusun, 4 status", () => {
    const p = S.PetaDiamRes.parse(peta);
    expect(p.features).toHaveLength(12);
    expect(new Set(p.features.map((f) => f.properties.status)).size).toBe(4);
  });
});

describe("dropping menolak data salah", () => {
  const dasar = dropping.req;
  it("kategori ganda", () => {
    expect(S.DroppingReq.safeParse({ ...dasar, isi: [dasar.isi[0], dasar.isi[0]] }).success).toBe(false);
  });
  it("LAINNYA tanpa keterangan", () => {
    expect(S.DroppingReq.safeParse({ ...dasar, isi: [{ kategori: "LAINNYA", jumlahPaket: 5 }] }).success).toBe(false);
  });
  it("jumlah di luar 1..10000", () => {
    expect(S.DroppingReq.safeParse({ ...dasar, isi: [{ kategori: "PANGAN", jumlahPaket: 0 }] }).success).toBe(false);
    expect(S.DroppingReq.safeParse({ ...dasar, isi: [{ kategori: "PANGAN", jumlahPaket: 10001 }] }).success).toBe(false);
  });
});
