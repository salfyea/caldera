"use client";

import { useEffect, useState } from "react";
import { KARTU_LAYAR_UTAMA, PANDUAN } from "@/content/panduan";
import { TombolBesar } from "./TombolBesar";

const kunci = (p: string) => `caldera:panduan:${p}`;

/** PRA-03: tampil otomatis pertama kali; bisa dibuka lagi lewat tombol "Cara pakai". */
export function PanduanTigaLangkah({ peran }: { peran: "kades" | "warga" }) {
  const [tampil, setTampil] = useState(false);
  const [n, setN] = useState(0);
  const kartu = [...PANDUAN[peran], KARTU_LAYAR_UTAMA];

  useEffect(() => {
    if (localStorage.getItem(kunci(peran)) !== "1") setTampil(true);
  }, [peran]);

  function selesai() {
    localStorage.setItem(kunci(peran), "1");
    setTampil(false);
    setN(0);
  }

  if (!tampil) {
    return (
      <button type="button" className="tombol kedua" style={{ minHeight: 48, fontSize: 16 }} onClick={() => setTampil(true)}>
        Cara pakai
      </button>
    );
  }

  const k = kartu[n];
  return (
    <section className="kartu tumpuk" aria-label="Cara pakai" aria-live="polite">
      <div aria-hidden="true" style={{ fontSize: 56, textAlign: "center" }}>{k.ikon}</div>
      {k.gambar && <img src={k.gambar} alt="" style={{ maxWidth: "100%" }} />}
      <h2 style={{ margin: 0, fontSize: 22 }}>{k.judul}</h2>
      <p style={{ margin: 0, fontSize: 18 }}>{k.teks}</p>
      <div aria-hidden="true" style={{ display: "flex", gap: 6, justifyContent: "center" }}>
        {kartu.map((_, i) => (
          <span key={i} style={{ width: 28, height: 6, borderRadius: 3, background: i === n ? "#111827" : "#D1D5DB" }} />
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: n > 0 ? "1fr 1fr" : "1fr", gap: 12 }}>
        {n > 0 && <TombolBesar varian="kedua" onClick={() => setN(n - 1)}>Kembali</TombolBesar>}
        {n < kartu.length - 1 ? <TombolBesar onClick={() => setN(n + 1)}>Lanjut</TombolBesar> : <TombolBesar onClick={selesai}>Selesai</TombolBesar>}
      </div>
    </section>
  );
}
