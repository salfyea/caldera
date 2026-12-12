"use client";

import { Jendela } from "@/components/Jendela";
import { TombolBesar } from "@/components/TombolBesar";
import { tanggalJamWib } from "@/lib/waktu";

export type IsiRuas = { status: string; sumber: string; waktu: string; pengisi?: string; catatan?: string | null };

export function RincianRuas({ nama, isi, onTutup, onUbah }: { nama: string; isi?: IsiRuas; onTutup: () => void; onUbah: () => void }) {
  return (
    <Jendela atas={<span className="chip">{isi ? (isi.status === "TUTUP" ? "Ditutup" : "Dibuka") : "Belum diisi"}</span>} judul={nama} sub="Status diisi petugas, bukan dihitung dari data gunung" onTutup={onTutup}>
      <div className="jendela-dua">
        {isi ? (
          <dl className="jendela-data">
            <div><dt>Sumber kabar</dt><dd>{isi.sumber}</dd></div>
            <div><dt>Waktu kabar</dt><dd>{tanggalJamWib(isi.waktu)}</dd></div>
            <div><dt>Diisi oleh</dt><dd>{isi.pengisi ?? "-"}</dd></div>
            <div><dt>Catatan</dt><dd>{isi.catatan || "Tidak ada"}</dd></div>
          </dl>
        ) : (
          <p>Belum ada kabar untuk ruas ini. Itu bukan berarti jalannya bisa dilewati.</p>
        )}
        <section className="jendela-ringkas">
          <span className="kecil">Ada kabar baru?</span>
          <p>Isi status beserta sumber dan waktunya.</p>
          <TombolBesar className="kecil-t" style={{ width: "100%" }} onClick={onUbah}>Ubah status</TombolBesar>
        </section>
      </div>
    </Jendela>
  );
}
