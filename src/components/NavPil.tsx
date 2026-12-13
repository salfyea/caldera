"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import GooeyNav from "@/components/rb/GooeyNav";
import { Ikon, type NamaIkon } from "@/components/Ikon";
import { Merek } from "@/components/Merek";

type Tautan = { label: string; href: string };
type Butir = { href: string; ikon: NamaIkon; judul: string; ket: string };

const SIAGA: Butir[] = [
  { href: "/cari", ikon: "orang", judul: "Cari warga (Bluetooth)", ket: "Kalau belum sampai pos pengungsian" },
  { href: "/siaga#tas", ikon: "kotak", judul: "Tas siaga", ket: "Daftar barang dan dokumen yang dibawa" },
  { href: "/siaga#erupsi", ikon: "seru", judul: "Saat erupsi", ket: "Yang dilakukan sebelum, saat, dan sesudah" },
  { href: "/siaga#cerita", ikon: "peta", judul: "Cerita Semeru", ket: "Kejadian nyata di peta, dengan sumbernya" },
  { href: "/siaga#kuis", ikon: "centang2", judul: "Kuis singkat", ket: "Lima pertanyaan bareng Kenti" },
];
const WARGA: Butir = { href: "/mulai", ikon: "rumah", judul: "Kabar dusunku", ket: "Pilih dusun, baca kabar, nyalakan notifikasi" };

/**
 * Navigasi pil halaman publik: logo, tautan bagian dengan GooeyNav (React Bits) yang mengikuti bagian
 * yang sedang dibaca, menu "Siaga bencana", dan satu tombol. Di HP semuanya dilipat ke satu tombol menu.
 */
export function NavPil({ tautan, diSiaga = false }: { tautan: Tautan[]; diSiaga?: boolean }) {
  const [aktif, setAktif] = useState(0);
  const [buka, setBuka] = useState<"" | "siaga" | "semua">("");
  const garis = useRef<HTMLSpanElement>(null);
  const tutup = () => setBuka("");

  useEffect(() => {
    const bagian = tautan.map((t) => document.querySelector(t.href)).filter(Boolean) as Element[];
    const amati = new IntersectionObserver(
      (masuk) => masuk.forEach((e) => {
        if (!e.isIntersecting) return;
        const i = bagian.indexOf(e.target);
        if (i >= 0) setAktif(i);
      }),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    bagian.forEach((el) => amati.observe(el));
    const gulir = () => {
      const sisa = document.documentElement.scrollHeight - innerHeight;
      if (garis.current) garis.current.style.transform = `scaleX(${sisa > 0 ? scrollY / sisa : 0})`;
    };
    gulir();
    addEventListener("scroll", gulir, { passive: true });
    return () => { amati.disconnect(); removeEventListener("scroll", gulir); };
  }, [tautan]);

  const daftar = (butir: Butir[]) => butir.map((b) => (
    <Link key={b.href} href={b.href} onClick={tutup} className="menu-butir">
      <span className="ubin"><Ikon nama={b.ikon} ukuran={22} /></span>
      <span><b>{b.judul}</b><small>{b.ket}</small></span>
    </Link>
  ));

  return (
    <header className="navpil" onKeyDown={(e) => e.key === "Escape" && tutup()}>
      <Link href="/" className="navpil-logo" aria-label="CALDERA, beranda"><Merek ukuran={22} /></Link>
      <GooeyNav
        className="navpil-gooey"
        items={tautan}
        activeIndex={aktif}
        onChange={(i) => setAktif(i)}
        theme="light"
        color="#3d2b1f"
        activeTextColor="#fbf1e1"
        colors={["#3d2b1f", "#8a6649", "#c9a47e"]}
        size="sm"
        frame={false}
      />
      {diSiaga
        ? <Link className="navpil-siaga" href="/mulai">Kabar dusunku</Link>
        : <button type="button" className="navpil-siaga" aria-expanded={buka === "siaga"} onClick={() => setBuka(buka === "siaga" ? "" : "siaga")}>Siaga bencana ▾</button>}
      <Link className="tombol utama kecil-t navpil-aksi" href="/login">Coba demo</Link>
      <button type="button" className="navpil-menu" aria-expanded={buka === "semua"} aria-label={buka === "semua" ? "Tutup menu" : "Buka menu"} onClick={() => setBuka(buka === "semua" ? "" : "semua")}>
        <Ikon nama={buka === "semua" ? "tutup" : "menu"} />
      </button>
      {buka === "siaga" && <nav className="menu-panel" aria-label="Menu siaga bencana">{daftar([...SIAGA, WARGA])}</nav>}
      {buka === "semua" && (
        <nav className="navpil-lipat naik-anim" aria-label="Menu halaman">
          {tautan.map((t) => <a key={t.href} href={t.href} onClick={tutup}>{t.label}</a>)}
          {daftar(diSiaga ? [WARGA] : [...SIAGA, WARGA])}
          <Link className="tombol utama" href="/login">Coba demo</Link>
        </nav>
      )}
      <span className="navpil-maju" ref={garis} aria-hidden="true" />
    </header>
  );
}
