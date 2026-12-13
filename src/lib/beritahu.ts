"use client";

import { sileo } from "sileo";

/**
 * Pemberitahuan singkat (Sileo). Warna diatur di globals.css (palet kopi, tanpa hijau/merah/kuning).
 * Hanya untuk hasil tindakan pengguna. Teks resmi PVMBG tidak pernah dikirim lewat sini.
 */
const pesan = (galat: unknown, cadangan: string) => (galat instanceof Error && galat.message ? galat.message : cadangan);

export const beritahu = {
  sukses: (judul: string, isi?: string) => sileo.success({ title: judul, description: isi }),
  info: (judul: string, isi?: string) => sileo.info({ title: judul, description: isi }),
  galat: (judul: string, galat?: unknown, cadangan = "Coba lagi sebentar lagi.") =>
    sileo.error({ title: judul, description: galat === undefined ? cadangan : pesan(galat, cadangan), duration: 6000 }),
  /** Satu notifikasi yang berubah dari "memuat" ke berhasil/gagal. */
  janji: <T,>(kerja: Promise<T>, t: { memuat: string; sukses: string | ((x: T) => string); galat?: string }) =>
    sileo.promise(kerja, {
      loading: { title: t.memuat },
      success: (x: T) => ({ title: typeof t.sukses === "function" ? t.sukses(x) : t.sukses }),
      error: (e: unknown) => ({ title: t.galat ?? "Belum berhasil", description: pesan(e, "Periksa sinyal, lalu coba lagi.") }),
    }),
};
