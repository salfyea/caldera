"use client";

import { useState } from "react";
import { Dasbor } from "@/components/Dasbor";
import { Ikon } from "@/components/Ikon";
import { Sapa } from "@/components/Sapa";
import { TombolBesar } from "@/components/TombolBesar";
import { namaPendek } from "@/components/PetaDiam";
import { lamanya } from "@/lib/rincianDusun";
import { kirim, useData } from "@/lib/useData";
import { jamWib, tanggalPanjang } from "@/lib/waktu";
import type { BarisRapor } from "@/lib/rapor";

type Rapor = { id: string; kode: string; dibuatPada: string; baris: BarisRapor[]; menjawab: number; tengah: number | null };
type Res = { aktif: string | null; rapor: Rapor[] };

const lama = (d: number | null) => (d === null ? "belum" : lamanya(d * 1000));
const banding = (s: number | null) => (s === null ? "—" : s === 0 ? "sama" : `${lamanya(Math.abs(s) * 1000)} ${s < 0 ? "lebih cepat" : "lebih lambat"}`);

export default function Page() {
  const d = useData<Res>("/api/latihan", 5);
  const [pesan, setPesan] = useState<string | null>(null);
  const [pilih, setPilih] = useState(0);
  const r = d.data?.rapor[pilih] ?? d.data?.rapor[0];

  async function aksi(a: "mulai" | "selesai") {
    setPesan(null);
    try {
      const h = await kirim<{ terkirim: number }>("/api/latihan", { aksi: a });
      setPesan(a === "mulai" ? `Latihan dimulai: ${h.terkirim} kepala dusun dikirimi kabar berlabel UJI (SMS simulasi dan notifikasi aplikasi).` : "Latihan diakhiri.");
      setPilih(0);
      d.muat();
    } catch (e) {
      setPesan(e instanceof Error ? e.message : "Gagal");
    }
  }

  return (
    <Dasbor
      judul="Latihan"
      pose="toa"
      sapa="Latih kepala dusun sebelum kejadian. Semua pesan berawalan UJI, warga dan Peta Diam tidak terpengaruh."
      aksi={d.data?.aktif
        ? <TombolBesar varian="kedua" className="kecil-t" onClick={() => aksi("selesai")}>Akhiri latihan</TombolBesar>
        : <TombolBesar className="kecil-t" ikon={<Ikon nama="kirim" ukuran={18} />} onClick={() => aksi("mulai")}>Mulai latihan</TombolBesar>}
    >
      {pesan && <p className="kartu" role="status">{pesan}</p>}
      {d.galat && !d.data && <p className="galat">{d.galat.pesan}</p>}
      {d.data && d.data.rapor.length === 0 && <Sapa pose="santai">Belum pernah latihan. Tekan “Mulai latihan”.</Sapa>}
      {d.data && d.data.rapor.length > 1 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }} role="group" aria-label="Pilih latihan">
          {d.data.rapor.map((x, i) => (
            <button key={x.id} type="button" className={`tombol kecil-t ${x.id === r?.id ? "utama" : "kedua"}`} onClick={() => setPilih(i)}>{tanggalPanjang(x.dibuatPada)} · {jamWib(x.dibuatPada)}</button>
          ))}
        </div>
      )}
      {r && (
        <>
          <section className="kartu ringkasan" aria-label="Ringkasan latihan">
            <div className="gelap"><span style={{ fontSize: 13, fontWeight: 600 }}>Latihan {r.kode}</span><span style={{ fontSize: 30, fontWeight: 800 }}>{d.data?.aktif === r.id ? "Berjalan" : "Selesai"}</span><span style={{ fontSize: 13 }}>Mulai {jamWib(r.dibuatPada)}</span></div>
            <div><span className="kecil">Dusun menjawab</span><span className="angka-tampil">{r.menjawab}<span className="bantu" style={{ fontSize: 20 }}> / {r.baris.length}</span></span></div>
            <div><span className="kecil">Waktu jawab tengah</span><span style={{ fontSize: 22, fontWeight: 800 }}>{r.tengah === null ? "—" : lamanya(r.tengah * 1000)}</span></div>
          </section>
          <section className="kartu" aria-label="Rapor per dusun" style={{ overflowX: "auto" }}>
            <table className="rapor">
              <thead><tr><th>Dusun</th><th>Terima</th><th>Umumkan</th><th>Dibanding sebelumnya</th></tr></thead>
              <tbody>
                {r.baris.map((b) => (
                  <tr key={b.kode}><th scope="row">{namaPendek(b.nama)}</th><td>{lama(b.terima)}</td><td>{lama(b.umum)}</td><td>{banding(b.selisih)}</td></tr>
                ))}
              </tbody>
            </table>
          </section>
        </>
      )}
    </Dasbor>
  );
}
