"use client";

import Link from "next/link";
import { useState, type Ref } from "react";
import { Ikon, type NamaIkon } from "@/components/Ikon";
import { Merek } from "@/components/Merek";

type Butir = { href: string; ikon: NamaIkon; judul: string; ket: string };

const SIAGA: Butir[] = [
  { href: "/siaga#tas", ikon: "kotak", judul: "Tas siaga", ket: "Daftar barang dan dokumen yang dibawa" },
  { href: "/siaga#erupsi", ikon: "seru", judul: "Saat erupsi", ket: "Yang dilakukan sebelum, saat, dan sesudah" },
  { href: "/siaga#cerita", ikon: "peta", judul: "Cerita Semeru", ket: "Kejadian nyata di peta, dengan sumbernya" },
  { href: "/siaga#kuis", ikon: "centang2", judul: "Kuis singkat", ket: "Lima pertanyaan bareng Kenti" },
];
const LAIN: Butir[] = [
  { href: "/#cara-kerja", ikon: "lanjut", judul: "Cara kerja", ket: "Dari kabar resmi sampai tanda terima" },
  { href: "/#coba", ikon: "putar", judul: "Coba 15 detik", ket: "Rasakan jadi kepala dusun" },
  { href: "/mulai", ikon: "rumah", judul: "Kabar dusunku", ket: "Pilih dusun, baca kabar, nyalakan notifikasi" },
];

export function NavPublik({ maju }: { maju?: Ref<HTMLSpanElement> }) {
  const [buka, setBuka] = useState<"" | "siaga" | "semua">("");
  const tutup = () => setBuka("");
  const daftar = (butir: Butir[]) => butir.map((b) => (
    <Link key={b.href} href={b.href} onClick={tutup} className="menu-butir">
      <span className="ubin"><Ikon nama={b.ikon} ukuran={22} /></span>
      <span><b>{b.judul}</b><small>{b.ket}</small></span>
    </Link>
  ));
  return (
    <nav className="b-nav" aria-label="Menu utama" onKeyDown={(e) => e.key === "Escape" && tutup()}>
      <Link href="/" onClick={tutup} aria-label="Beranda CALDERA" style={{ textDecoration: "none" }}><Merek ukuran={22} /></Link>
      <div className="b-nav-tautan">
        <Link href="/#cara-kerja">Cara kerja</Link>
        <button type="button" aria-expanded={buka === "siaga"} onClick={() => setBuka(buka === "siaga" ? "" : "siaga")}>Siaga bencana ▾</button>
        <Link href="/mulai">Kabar dusunku</Link>
        <Link href="/#tanya">Tanya</Link>
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <button type="button" className="tombol kedua kecil-t menu-hp" aria-expanded={buka === "semua"} onClick={() => setBuka(buka === "semua" ? "" : "semua")}>Menu</button>
        <Link className="tombol utama kecil-t" href="/login">Coba demo</Link>
      </div>
      {maju && <span className="b-maju" ref={maju} />}
      {buka && (
        <div className="menu-panel">
          {buka === "semua" && daftar(LAIN)}
          {daftar(SIAGA)}
        </div>
      )}
    </nav>
  );
}
