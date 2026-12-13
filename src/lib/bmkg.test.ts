import { describe, expect, it } from "vitest";
import { bacaPeringatan, bacaPrakiraan, bacaRss } from "./bmkg";

const kini = Date.parse("2026-01-01T00:00:00Z");
const cap = (isi: string, sampai = "2026-01-01T12:00:00+07:00", status = "Actual") =>
  `<alert><status>${status}</status><info><headline>Contoh</headline><description>${isi}</description><expires>${sampai}</expires></info></alert>`;

describe("data BMKG (contoh fiktif)", () => {
  it("mengambil empat waktu berikutnya", () => {
    const x = (j: number) => ({ datetime: `2026-01-01T0${j}:00:00Z`, local_datetime: `2026-01-01 1${j}:00:00`, weather_desc: "Berawan", t: 25, hu: 80 });
    const hasil = bacaPrakiraan({ data: [{ cuaca: [[x(0), x(1), x(2)], [x(3), x(4)]] }] }, kini);
    expect(hasil).toHaveLength(4);
    expect(hasil[0]).toMatchObject({ jam: "10.00", cuaca: "Berawan", suhu: 25 });
    expect(bacaPrakiraan({ error: true })).toEqual([]);
  });
  it("hanya mengikuti tautan resmi untuk provinsi yang diminta", () => {
    const item = (t: string, l: string) => `<item><title>${t}</title><link>${l}</link></item>`;
    const resmi = "https://www.bmkg.go.id/alerts/nowcast/id/ABC123_alert.xml";
    const rss = `<rss><channel>${item("Hujan di Jawa Timur", resmi)}${item("Hujan di Jawa Timur", "https://contoh.test/x_alert.xml")}${item("Hujan di Bali", resmi)}</channel></rss>`;
    expect(bacaRss(rss)).toEqual([resmi]);
  });
  it("menampilkan peringatan yang masih berlaku dan menyebut kecamatan sekitar", () => {
    expect(bacaPeringatan(cap("Hujan di CANDIPURO dan sekitarnya"), kini)?.kecamatan).toEqual(["Candipuro"]);
    expect(bacaPeringatan(cap("Hujan di Kamal"), kini)).toBeNull();
    expect(bacaPeringatan(cap("Candipuro", "2025-12-31T00:00:00+07:00"), kini)).toBeNull();
    expect(bacaPeringatan(cap("Candipuro", undefined, "Exercise"), kini)).toBeNull();
  });
});
