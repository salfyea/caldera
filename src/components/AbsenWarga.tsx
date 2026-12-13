"use client";

import { useState } from "react";
import { Ikon } from "@/components/Ikon";
import { RuteEvakuasi } from "@/components/RuteEvakuasi";
import { JENIS_TOLONG } from "@/lib/bantuan";
import type { Absen } from "@/lib/absen";
import { useData } from "@/lib/useData";
import { jamWib } from "@/lib/waktu";

type Saring = "belum" | "semua" | "tiba";
const TANPA_TUTUP: [number, number][][] = [];

/** Absen warga terdaftar untuk kabar yang sedang aktif. Yang belum melapor tampil paling dulu. */
export function AbsenWarga({ url }: { url: string }) {
  const { data, galat } = useData<Absen>(url, 30);
  const [cari, setCari] = useState("");
  const [saring, setSaring] = useState<Saring>("belum");
  const [cariJalan, setCariJalan] = useState<string | null>(null);
  const [galatTutup, setGalatTutup] = useState("");
  if (!data) return <p className="kartu" role="status">{galat?.pesan ?? "Memuat absen…"}</p>;
  const tolong = data.warga.filter((w) => w.tolong).sort((a, b) => a.tolong!.waktu.localeCompare(b.tolong!.waktu));
  const sasaran = tolong.find((w) => w.id === cariJalan);
  async function selesai(id: string) {
    const r = await fetch(`${url}?id=${encodeURIComponent(id)}`, { method: "DELETE" }).catch(() => null);
    setGalatTutup(r?.ok ? "" : "Belum berhasil. Coba lagi.");
    if (r?.ok) setCariJalan(null);
  }
  const belum = data.warga.filter((w) => !w.baca && !w.tiba);
  const tiba = data.warga.filter((w) => w.tiba);
  const q = cari.trim().toLowerCase();
  const tampil = (saring === "belum" ? belum : saring === "tiba" ? tiba : data.warga).filter((w) => !q || `${w.nama} ${w.nomor} ${w.dusun}`.toLowerCase().includes(q));
  const pilihan: [Saring, string, number][] = [["belum", "Belum melapor", belum.length], ["tiba", "Di titik kumpul", tiba.length], ["semua", "Semua", data.warga.length]];
  return (
    <section className="kartu tumpuk" aria-labelledby="judul-absen">
      <h2 id="judul-absen" style={{ margin: 0 }}>Absen warga</h2>
      {!data.adaKabar && <span className="kecil">Belum ada kabar aktif. Absen mulai terisi setelah kabar dikirim.</span>}
      {tolong.length > 0 && (
        <div className="absen-tolong" role="alert">
          <strong>{tolong.length} warga minta tolong</strong>
          {tolong.map((w) => (
            <div key={w.id} className="absen-tolong-baris">
              <div>
                <b>{w.nama} · {JENIS_TOLONG[w.tolong!.jenis]}</b>
                <span className="kecil">{w.dusun} · {w.nomor} · {jamWib(w.tolong!.waktu)} · posisi ±{w.tolong!.akurasi} m</span>
              </div>
              <div className="absen-tolong-aksi">
                <button type="button" className="tombol utama kecil-t" onClick={() => setCariJalan(cariJalan === w.id ? null : w.id)}>Cari jalan ke sana</button>
                <a className="tombol kedua kecil-t" href={`https://www.openstreetmap.org/?mlat=${w.tolong!.lat}&mlon=${w.tolong!.lng}#map=18/${w.tolong!.lat}/${w.tolong!.lng}`} target="_blank" rel="noopener noreferrer">Peta</a>
                {w.telp && <a className="tombol kedua kecil-t" href={`tel:${w.telp}`}>Telepon</a>}
                <button type="button" className="tautan" onClick={() => selesai(w.id)}>Sudah ditangani</button>
              </div>
            </div>
          ))}
          {galatTutup && <span className="galat">{galatTutup}</span>}
        </div>
      )}
      {sasaran && <RuteEvakuasi key={sasaran.id} judul={`Jalan ke ${sasaran.nama}`} zona={false} tutup={TANPA_TUTUP} tujuan={[{ nama: sasaran.nama, lat: sasaran.tolong!.lat, lng: sasaran.tolong!.lng }]} />}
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
            <li key={w.id} data-k={w.tiba ? "tiba" : w.baca ? "baca" : "belum"} data-tolong={w.tolong ? "ya" : undefined}>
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
