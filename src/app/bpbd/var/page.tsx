"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Atribusi } from "@/components/Atribusi";
import { Dasbor } from "@/components/Dasbor";
import type { AtribusiT } from "@/lib/schema";
import { tanggalPanjang } from "@/lib/waktu";

type Laporan = { namaGunung: string; tanggal: string; periodeLaporan: string | null; nomorLaporan: string; levelAktivitas: number; rekomendasiResmi: string; tautanSumber: string };
type Hasil = { laporan: Laporan[]; atribusi: AtribusiT };

/** Laporan aktivitas gunung api (VAR) dari MAGMA, apa adanya. Bawaan: hari-hari yang diputar ulang. */
export default function HalamanVar() {
  const [awal, setAwal] = useState("2025-11-17");
  const [akhir, setAkhir] = useState("2025-11-19");
  const [hasil, setHasil] = useState<Hasil | null>(null);
  const [pesan, setPesan] = useState("");

  async function muat(e?: FormEvent) {
    e?.preventDefault();
    setPesan("Memuat laporan…");
    setHasil(null);
    const r = await fetch(`/api/var?code=SMR&start_date=${awal}&end_date=${akhir}`, { cache: "no-store" }).catch(() => null);
    const j = r ? await r.json().catch(() => null) : null;
    if (r?.status === 404) return setPesan("Laporan VAR belum tersedia di situs ini: server memakai mode arsip dan arsip tim tidak diunggah ke situs publik.");
    if (!r?.ok) return setPesan(j?.error?.pesan ?? "Laporan belum bisa diambil dari MAGMA.");
    setHasil(j);
    setPesan("");
  }
  useEffect(() => { void muat(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Dasbor judul="Laporan VAR Semeru">
      <form className="kartu var-saring" onSubmit={muat}>
        <label>Dari<input type="date" required value={awal} onChange={(e) => setAwal(e.target.value)} /></label>
        <label>Sampai<input type="date" required value={akhir} onChange={(e) => setAkhir(e.target.value)} /></label>
        <button type="submit" className="tombol utama">Tampilkan</button>
        <span className="kecil">Paling panjang 31 hari.</span>
      </form>
      {pesan && <p className="kartu" role="status">{pesan}</p>}
      {hasil && hasil.laporan.length === 0 && <p className="kartu">Tidak ada laporan pada rentang ini.</p>}
      {hasil?.laporan.map((l) => (
        <article key={l.nomorLaporan} className="kartu tumpuk">
          <strong>{l.namaGunung} · Level {l.levelAktivitas}</strong>
          <span className="kecil">{tanggalPanjang(l.tanggal)}{l.periodeLaporan ? ` · pukul ${l.periodeLaporan}` : ""} · No. {l.nomorLaporan}</span>
          <p style={{ margin: 0, whiteSpace: "pre-wrap" }}>{l.rekomendasiResmi}</p>
          <a className="tautan-kecil" href={l.tautanSumber} target="_blank" rel="noopener noreferrer">Buka di MAGMA Indonesia</a>
        </article>
      ))}
      {hasil && <Atribusi atribusi={hasil.atribusi} />}
    </Dasbor>
  );
}
