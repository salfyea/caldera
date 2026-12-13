"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { kirim } from "@/lib/useData";
import { Ikon, type NamaIkon } from "./Ikon";
import { Kenti, Merek } from "./Merek";

type Menu = [href: string, label: string, ikon: NamaIkon];
const BANTUAN: Menu = ["/relawan/dropping", "Catat bantuan", "kotak"];
const PETA: Menu = ["/bpbd", "Peta Diam", "peta"];
const DESA: Menu = ["/desa", "Dasbor desa", "rumah"];
const KABAR: Menu = ["/notifikasi", "Notifikasi", "lonceng"];
const ABSEN: Menu = ["/bpbd/absen", "Absen warga", "orang"];
const STATISTIK: Menu = ["/bpbd/statistik", "Statistik", "kotak"];
const VAR: Menu = ["/bpbd/var", "Laporan VAR", "dokumen"];
const LATIHAN: Menu = ["/bpbd/latihan", "Latihan", "jam"];
const PASCA: Menu[] = [["/bpbd/ruas", "Ruas jalan", "jalan"], ["/bpbd/opsi", "Titik bantuan", "pin"]];
const MENU: Record<string, [grup: string, isi: Menu[]][]> = {
  R1: [["Sistem", [["/admin", "Admin", "roda"], ["/admin/pengiriman", "Pengiriman", "kirim"]]], ["Saat kejadian", [PETA, STATISTIK, ABSEN, VAR]], ["Persiapan", [LATIHAN, DESA, KABAR]]],
  R2: [["Saat kejadian", [PETA, STATISTIK, ABSEN, VAR]], ["Persiapan", [LATIHAN]], ["Pasca-bencana", [...PASCA, BANTUAN]], ["Lainnya", [KABAR]]],
  R3: [["Persiapan", [DESA]], ["Pasca-bencana", [BANTUAN]], ["Lainnya", [KABAR]]],
  R6: [["Pasca-bencana", [BANTUAN]], ["Lainnya", [KABAR]]],
};

export function Navigasi({ peran, nama, adaVar }: { peran: string; nama?: string; adaVar?: boolean }) {
  const r = useRouter();
  const jalur = usePathname();
  const nav = useRef<HTMLElement>(null);
  const [ciut, setCiut] = useState(false);
  useEffect(() => { setCiut(localStorage.getItem("caldera:menu-ciut") === "1"); }, []);
  const ubah = () => setCiut((c) => { localStorage.setItem("caldera:menu-ciut", c ? "0" : "1"); return !c; });
  const menu = (MENU[peran] ?? []).map(([grup, isi]) => [grup, isi.filter((m) => m !== VAR || adaVar)] as const);
  const kini = (MENU[peran] ?? []).flatMap(([, isi]) => isi).find(([h]) => h === jalur)?.[1];
  useEffect(() => {
    const daftar = nav.current;
    const aktif = daftar?.querySelector('[aria-current="page"]');
    if (!daftar || !aktif || daftar.scrollWidth <= daftar.clientWidth) return;
    const menuBox = daftar.getBoundingClientRect();
    const aktifBox = aktif.getBoundingClientRect();
    if (aktifBox.left < menuBox.left || aktifBox.right > menuBox.right) {
      daftar.scrollLeft += aktifBox.left - menuBox.left;
    }
  }, [jalur, peran]);

  return (
    <aside className="rel" data-ciut={ciut ? "1" : "0"}>
      <div className="rel-atas">
        <Merek ukuran={24} />
        <button type="button" className="rel-ciut" onClick={ubah} aria-expanded={!ciut} aria-label={ciut ? "Lebarkan menu" : "Ciutkan menu"}><Ikon nama="lanjut" ukuran={16} /></button>
      </div>
      <nav ref={nav} aria-label="Menu dasbor">
        {menu.map(([grup, isi]) => (
          <div key={grup} style={{ display: "contents" }}>
            <span className="grup">{grup}</span>
            {isi.map(([h, l, i]) => (
              <Link key={h} href={h} title={l} aria-current={jalur === h ? "page" : undefined}><Ikon nama={i} /><span className="tk">{l}</span></Link>
            ))}
          </div>
        ))}
      </nav>
      <div className="saya">
        <Kenti pose="santai" ukuran={40} />
        <strong>{nama}</strong>
        <button type="button" title="Keluar" onClick={async () => { await kirim("/api/auth/logout").catch(() => {}); r.push("/login"); }}><Ikon nama="keluar" ukuran={16} /><span className="tk">Keluar</span></button>
      </div>
      {kini && <span className="rel-tab" aria-hidden="true">{kini}</span>}
    </aside>
  );
}
