"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import GooeyNav from "@/components/rb/GooeyNav";
import { Ikon, type NamaIkon } from "@/components/Ikon";
import { Merek } from "@/components/Merek";

type Tautan = { label: string; href: string };
type Butir = { href: string; ikon: NamaIkon; judul: string; ket?: string };

const WARGA: Butir[] = [
  { href: "/mulai", ikon: "rumah", judul: "Kabar dusunku", ket: "Pilih dusun untuk membaca kabar." },
  { href: "/cari", ikon: "orang", judul: "Radar Bluetooth", ket: "Cara mengirim tanda dan mencari warga di Android." },
];
const SIAGA: Butir[] = [
  { href: "/siaga#tas", ikon: "kotak", judul: "Isi tas siaga" },
  { href: "/siaga#erupsi", ikon: "seru", judul: "Panduan erupsi" },
  { href: "/siaga#cerita", ikon: "peta", judul: "Cerita Semeru" },
  { href: "/siaga#kuis", ikon: "centang2", judul: "Kuis singkat" },
];

const PINTAS = [
  { href: "/", ikon: "rumah", label: "Beranda", judul: "Beranda" },
  { href: "/mulai", ikon: "toa", label: "Kabar", judul: "Kabar dusunku" },
  { href: "/cari", ikon: "radar", label: "Radar", judul: "Radar Bluetooth" },
] as const;

export function MenuWarga({ tautan }: { tautan?: Tautan[] }) {
  const jalur = usePathname();
  const [buka, setBuka] = useState(false);
  const menu = useRef<HTMLElement>(null);
  const pemicu = useRef<HTMLButtonElement>(null);
  const tutup = () => setBuka(false);

  useEffect(() => {
    if (!buka) return;
    function tutupDariLuar(e: Event) {
      if (e.target instanceof Node && !menu.current?.contains(e.target)) tutup();
    }
    document.addEventListener("pointerdown", tutupDariLuar);
    document.addEventListener("focusin", tutupDariLuar);
    return () => {
      document.removeEventListener("pointerdown", tutupDariLuar);
      document.removeEventListener("focusin", tutupDariLuar);
    };
  }, [buka]);

  const daftar = (butir: Butir[]) => butir.map((b) => (
    <Link key={b.href} href={b.href} onClick={tutup} className="menu-butir">
      <Ikon nama={b.ikon} ukuran={20} />
      <span><b>{b.judul}</b>{b.ket && <small>{b.ket}</small>}</span>
    </Link>
  ));

  return (
    <>
      {buka && <div className="navpil-latar" aria-hidden="true" />}
      <nav ref={menu} aria-label="Menu warga" className={tautan ? "navpil-menu" : "navpil-menu navpil-hp"} onKeyDown={(e) => {
        if (e.key === "Escape" && buka) {
          tutup();
          pemicu.current?.focus();
        }
      }}>
        {PINTAS.map((t) => (
          <Link key={t.href} className="navpil-pintas" aria-label={t.judul}
            href={t.href === "/" && jalur === "/" ? "#atas" : t.href}
            aria-current={jalur === t.href ? "page" : undefined} onClick={tutup}>
            <Ikon nama={t.ikon} ukuran={22} />{t.label}
          </Link>
        ))}
        <button ref={pemicu} type="button" className="navpil-pemicu" data-siaga={jalur === "/siaga"} aria-expanded={buka}
          aria-controls={buka ? "menu-warga" : undefined} onClick={() => setBuka(!buka)}>
          <span className="navpil-lebar">Menu warga <Ikon nama="lanjut" ukuran={16} /></span>
          <span className="navpil-ringkas"><Ikon nama={buka ? "tutup" : "menu"} ukuran={22} />{buka ? "Tutup" : "Menu"}</span>
        </button>
        {buka && (
          <div className="menu-panel" id="menu-warga">
            <div className="menu-warga">
              {daftar(WARGA.filter((item) => item.href !== jalur))}
            </div>
            <div className="menu-siaga">
              <strong>Belajar siaga</strong>
              {daftar(SIAGA)}
            </div>
            {tautan && jalur !== "/siaga" && (
              <div className="menu-halaman">
                <strong>Di halaman ini</strong>
                {tautan.filter((t) => t.href !== "#atas").map((t) => <a key={t.href} href={t.href} onClick={tutup}>{t.label}</a>)}
              </div>
            )}
            <Link className="tombol utama" href="/login" onClick={tutup}>Coba demo</Link>
          </div>
        )}
      </nav>
    </>
  );
}

export function NavPil({ tautan }: { tautan: Tautan[] }) {
  const [aktif, setAktif] = useState(0);
  const garis = useRef<HTMLSpanElement>(null);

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

  return (
    <header className="navpil">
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
      <MenuWarga tautan={tautan} />
      <Link className="tombol utama kecil-t navpil-aksi" href="/login">Coba demo</Link>
      <span className="navpil-maju" ref={garis} aria-hidden="true" />
    </header>
  );
}
