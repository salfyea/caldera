"use client";

import type { ReactNode } from "react";
import { Jendela } from "@/components/Jendela";
import { PetaPosko } from "@/components/PetaPosko";

/** Rincian satu usulan titik bantuan; dipakai daftar opsi dan peta usulan. */
export function RincianTitik({ nama, paket, semua, baris, di, onTutup }: { nama: string; di?: { lat: number; lng: number }; paket: number; semua: { nama: string; paket: number }[]; baris: [string, ReactNode][]; onTutup: () => void }) {
  const total = semua.reduce((n, t) => n + t.paket, 0) || paket;
  const terbesar = Math.max(1, ...semua.map((t) => t.paket));
  const bagian = Math.round((paket / total) * 100);
  return (
    <Jendela judul={nama} sub="Usulan lokasi, belum disetujui siapa pun" onTutup={onTutup}>
      <div className="jendela-dua">
        <div className="tumpuk">
          <div className="jendela-meter">
            <div className="cincin" style={{ background: `conic-gradient(var(--kopi) ${bagian}%, #e3d5bf 0)` }}><div><b>{paket}</b><span>paket</span></div></div>
            <div><strong>{bagian}% dari {total} paket</strong><span className="kecil">Angka contoh, bukan stok nyata</span></div>
          </div>
          <ul className="titik-banding" aria-label="Perbandingan paket antar titik">
            {semua.map((t) => (
              <li key={t.nama} data-ini={t.nama === nama}>
                <span>{t.nama}</span><b>{t.paket}</b>
                <i aria-hidden="true" style={{ width: `${(t.paket / terbesar) * 100}%` }} />
              </li>
            ))}
          </ul>
        </div>
        <dl className="jendela-data atas-bawah">
          {baris.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
        </dl>
      </div>
      {di && <PetaPosko fokus={null} titik={[{ nama, lat: di.lat, lng: di.lng, jenis: "ambil" }]} />}
    </Jendela>
  );
}
