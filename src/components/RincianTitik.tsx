"use client";

import type { ReactNode } from "react";
import { Jendela } from "@/components/Jendela";

/** Rincian satu usulan titik bantuan; dipakai daftar opsi dan peta usulan. */
export function RincianTitik({ nama, paket, baris, onTutup }: { nama: string; paket: number; baris: [string, ReactNode][]; onTutup: () => void }) {
  return (
    <Jendela atas={<span className="chip">SIMULASI</span>} judul={nama} sub="Usulan lokasi, belum disetujui siapa pun" onTutup={onTutup}>
      <div className="jendela-dua">
        <div className="jendela-meter">
          <div className="cincin" style={{ background: "#e9dfce" }}><div><b>{paket}</b><span>paket</span></div></div>
          <div><strong>Paket direncanakan</strong><span className="kecil">Angka latihan, bukan stok nyata</span></div>
        </div>
        <dl className="jendela-data">
          {baris.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
        </dl>
      </div>
    </Jendela>
  );
}
