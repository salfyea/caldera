"use client";

import type { Jam, Peringatan } from "@/lib/bmkg";
import { useData } from "@/lib/useData";
import { jamWib } from "@/lib/waktu";

/** Cuaca desa dan peringatan dini dari BMKG. Gagal dimuat = kartu tidak tampil, supaya tidak menampilkan yang usang. */
export function KartuCuaca({ order }: { order?: number }) {
  const { data } = useData<{ prakiraan: Jam[]; peringatan: Peringatan[] | null }>("/api/cuaca", 600);
  if (!data || (!data.prakiraan.length && !data.peringatan?.length)) return null;
  return (
    <section className="urut kartu cuaca" style={{ order }} aria-label="Cuaca dari BMKG">
      <h2 className="judul-kolom" style={{ margin: 0 }}>Cuaca di Sumberwuluh</h2>
      {data.peringatan?.map((p) => (
        <div key={p.judul + p.sampai} className="cuaca-peringatan" role="alert">
          <strong>{p.judul}</strong>
          <span className="kecil">Menyebut {p.kecamatan.join(", ")} · berlaku sampai {jamWib(p.sampai)}</span>
          <details><summary>Baca teks BMKG</summary><p style={{ whiteSpace: "pre-line" }}>{p.isi}</p></details>
        </div>
      ))}
      {data.peringatan?.length === 0 && <span className="kecil">Saat ini tidak ada peringatan dini BMKG yang menyebut kecamatan sekitar.</span>}
      {data.peringatan === null && <span className="kecil">Peringatan dini belum bisa diperiksa.</span>}
      <ul className="cuaca-jam">
        {data.prakiraan.map((j) => (
          <li key={j.tanggal + j.jam}><b>{j.jam}</b><span>{j.cuaca}</span><span>{j.suhu}°C</span></li>
        ))}
      </ul>
      <span className="kecil">Sumber: BMKG (Badan Meteorologi, Klimatologi, dan Geofisika)</span>
    </section>
  );
}
