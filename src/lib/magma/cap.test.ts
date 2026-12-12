import { describe, expect, it } from "vitest";
import { bacaFeedCap, bacaPesanCap } from "./cap";

const URL_RESMI = "https://vsi.esdm.go.id/data/api/public/cap/ven/674a33b1-f192-46cf-b477-3c91eeed1d74";

describe("CAP publik dengan XML fiktif", () => {
  it("mengambil entri resmi dan menolak URL detail dari host lain", () => {
    const xml = `<feed xmlns="http://www.w3.org/2005/Atom"><entry><id>contoh-1</id><title>Semeru — Volcanic Eruption</title><link href="${URL_RESMI}"/></entry><entry><id>contoh-2</id><title>Semeru</title><link href="https://contoh.test/ambil"/></entry></feed>`;
    expect(bacaFeedCap(xml)).toEqual([{ id: "contoh-1", judul: "Semeru — Volcanic Eruption", url: URL_RESMI }]);
  });

  it("menjaga instruksi resmi persis dan hanya menerima status Actual untuk gunung yang cocok", () => {
    const xml = (status: string, area: string) => `<alert xmlns="urn:oasis:names:tc:emergency:cap:1.2"><identifier>contoh-cap-1</identifier><status>${status}</status><sent>2025-11-19T10:00:00+07:00</sent><info><language>id-ID</language><instruction>  Teks fiktif.\nBaris kedua.  </instruction><web>https://contoh.test/laporan</web><area><areaDesc>${area}</areaDesc></area></info></alert>`;
    expect(bacaPesanCap(xml("Actual", "Semeru (Jawa Timur)"), "Semeru")?.teksResmi).toBe("  Teks fiktif.\nBaris kedua.  ");
    expect(bacaPesanCap(xml("Exercise", "Semeru (Jawa Timur)"), "Semeru")).toBeNull();
    expect(bacaPesanCap(xml("Actual", "Ibu (Maluku Utara)"), "Semeru")).toBeNull();
  });

  it("menolak deklarasi entitas XML", () => {
    expect(() => bacaFeedCap('<!DOCTYPE feed [<!ENTITY x "rahasia">]><feed/>')).toThrow("tidak valid");
  });
});
