import { z } from "zod";
import { parseCsv } from "./csv";

/** PRA-01: periksa CSV dusun atau kontak. Baris yang salah dilaporkan dengan nomor barisnya. */
const teks = (min: number, maks: number, apa: string) => z.string().min(min, `${apa} kosong`).max(maks, `${apa} terlalu panjang`);
const angka = (min: number, maks: number, apa: string, bulat = false) =>
  z.string().min(1, `${apa} kosong`).transform(Number).pipe(
    (bulat ? z.number().int(`${apa} harus bilangan bulat`) : z.number()).min(min, `${apa} di luar rentang`).max(maks, `${apa} di luar rentang`),
  );
const kode = z.string().regex(/^[A-Z0-9_-]{2,12}$/, "kode dusun harus huruf besar/angka, 2-12 karakter");

const BarisDusun = z.object({
  kode,
  nama: teks(2, 80, "nama"),
  lat: angka(-11, 6, "lat"),
  lng: angka(95, 141, "lng"),
  jumlah_rumah: angka(0, 10_000, "jumlah_rumah", true),
  urutan_kirim: angka(1, 999, "urutan_kirim", true),
});

const BarisKontak = z.object({
  dusun_kode: kode,
  peran: z.enum(["R4", "R5", "R6"], { message: "peran harus R4, R5, atau R6" }),
  nama: teks(2, 80, "nama"),
  nomor: z.string().regex(/^\+?\d{8,15}$/, "nomor harus 8-15 angka"),
  urutan: angka(1, 9, "urutan", true),
});

export type Dusun = z.output<typeof BarisDusun>;
export type Kontak = z.output<typeof BarisKontak>;
export type Ditolak = { baris: number; alasan: string };
export const MAKS_BARIS = 200;

export function periksaCsv(isi: string):
  | { jenis: "dusun"; sah: Dusun[]; ditolak: Ditolak[] }
  | { jenis: "kontak"; sah: (Kontak & { baris: number })[]; ditolak: Ditolak[] } {
  const baris = parseCsv(isi);
  if (!baris.length) throw new Error("CSV kosong: perlu baris judul dan minimal satu data");
  if (baris.length > MAKS_BARIS) throw new Error(`Maksimal ${MAKS_BARIS} baris`);
  const jenis = "dusun_kode" in baris[0] ? "kontak" : "dusun";
  const skema = jenis === "kontak" ? BarisKontak : BarisDusun;
  const wajib = Object.keys(skema.shape);
  const hilang = wajib.filter((k) => !(k in baris[0]));
  if (hilang.length) throw new Error(`Kolom wajib tidak ada: ${hilang.join(", ")}`);

  const sah: unknown[] = [];
  const ditolak: Ditolak[] = [];
  const terlihat = new Set<string>();
  baris.forEach((r, i) => {
    const nomor = i + 2;
    const h = skema.safeParse(r);
    if (!h.success) return void ditolak.push({ baris: nomor, alasan: h.error.issues[0].message });
    const d = h.data as Partial<Dusun & Kontak>;
    const kunci = jenis === "kontak" ? `${d.dusun_kode}/${d.peran}/${d.urutan}` : `${d.kode}`;
    if (terlihat.has(kunci)) return void ditolak.push({ baris: nomor, alasan: "data ganda dengan baris sebelumnya" });
    terlihat.add(kunci);
    sah.push(jenis === "kontak" ? { ...h.data, baris: nomor } : h.data);
  });
  return { jenis, sah, ditolak } as ReturnType<typeof periksaCsv>;
}
