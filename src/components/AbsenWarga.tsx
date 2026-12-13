"use client";

import { useState } from "react";
import { Ikon } from "@/components/Ikon";
import type { Absen } from "@/lib/absen";
import { useData } from "@/lib/useData";
import { jamWib } from "@/lib/waktu";

type Saring = "belum" | "semua" | "tiba";

/** Absen warga terdaftar untuk kabar yang sedang aktif. Yang belum melapor tampil paling dulu. */
export function AbsenWarga({ url }: { url: string }) {
  const { data, galat } = useData<Absen>(url, 20);
  const [cari, setCari] = useState("");
  const [saring, setSaring] = useState<Saring>("belum");
  if (!data) return <p className="kartu" role="status">{galat?.pesan ?? "Memuat absen…"}</p>;
  const belum = data.warga.filter((w) => !w.baca && !w.tiba);
  const tiba = data.warga.filter((w) => w.tiba);
  const q = cari.trim().toLowerCase();
  const tampil = (saring === "belum" ? belum : saring === "tiba" ? tiba : data.warga).filter((w) => !q || `${w.nama} ${w.nomor} ${w.dusun}`.toLowerCase().includes(q));
  const pilihan: [Saring, string, number][] = [["belum", "Belum melapor", belum.length], ["tiba", "Di titik kumpul", tiba.length], ["semua", "Semua", data.warga.length]];
  return (
    <section className="kartu tumpuk" aria-labelledby="judul-absen">
      <h2 id="judul-absen" style={{ margin: 0 }}>Absen warga</h2>
      {!data.adaKabar && <span className="kecil">Belum ada kabar aktif. Absen mulai terisi setelah kabar dikirim.</span>}
      <div className="absen-angka">
        {pilihan.map(([k, label, n]) => (
          <button key={k} type="button" aria-pressed={saring === k} onClick={() => setSaring(k)}><b>{n}</b><span>{label}</span></button>
        ))}
      </div>
      <input type="search" value={cari} onChange={(e) => setCari(e.target.value)} placeholder="Cari nama, nomor, atau dusun" aria-label="Cari warga" />
      {tampil.length === 0 ? (
        <span className="kecil">{data.warga.length === 0 ? "Belum ada warga yang mendaftar." : "Tidak ada warga pada pilihan ini."}</span>
      ) : (
        <ul className="absen-daftar">
          {tampil.map((w) => (
            <li key={w.id} data-k={w.tiba ? "tiba" : w.baca ? "baca" : "belum"}>
              <span className="absen-ikon"><Ikon nama={w.tiba ? "pin" : w.baca ? "centang" : "jam"} ukuran={18} /></span>
              <div>
                <strong>{w.nama}</strong>
                <span className="kecil">{w.dusun} · {w.nomor}</span>
                <span className="kecil">{w.tiba ? `Di titik kumpul ${jamWib(w.tiba)}` : w.baca ? `Sudah baca ${jamWib(w.baca)}` : "Belum melapor"}</span>
              </div>
              {w.telp && <a className="tombol kedua kecil-t" href={`tel:${w.telp}`}>Telepon</a>}
            </li>
          ))}
        </ul>
      )}
      {data.demo && <span className="kecil">Situs demo: nomor disamarkan karena siapa pun bisa masuk sebagai petugas.</span>}
    </section>
  );
}
