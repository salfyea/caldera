"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import GooeyNav from "@/components/rb/GooeyNav";
import { Ikon } from "@/components/Ikon";
import { Merek } from "@/components/Merek";

type Tautan = { label: string; href: string };

/**
 * Navigasi pil halaman perkenalan: logo, tautan dengan GooeyNav (React Bits) yang mengikuti bagian
 * yang sedang dibaca, dan satu tombol. Di HP tautan dilipat ke satu tombol menu.
 */
export function NavPil({ tautan }: { tautan: Tautan[] }) {
  const [aktif, setAktif] = useState(0);
  const [buka, setBuka] = useState(false);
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
      <Link className="tombol utama kecil-t navpil-aksi" href="/login">Coba demo</Link>
      <button type="button" className="navpil-menu" aria-expanded={buka} aria-controls="navpil-lipat" aria-label={buka ? "Tutup menu" : "Buka menu"} onClick={() => setBuka((b) => !b)}>
        <Ikon nama={buka ? "tutup" : "menu"} />
      </button>
      {buka && (
        <nav id="navpil-lipat" className="navpil-lipat naik-anim" aria-label="Menu halaman">
          {tautan.map((t) => <a key={t.href} href={t.href} onClick={() => setBuka(false)}>{t.label}</a>)}
          <Link className="tombol utama" href="/login">Coba demo</Link>
        </nav>
      )}
      <span className="navpil-maju" ref={garis} aria-hidden="true" />
    </header>
  );
}
