"use client";

import { useEffect, useState } from "react";
import { KARTU_LAYAR_UTAMA, PANDUAN } from "@/content/panduan";
import { Ikon } from "./Ikon";
import { Kenti, type Pose } from "./Merek";
import { TombolBesar } from "./TombolBesar";

const POSE: Pose[] = ["melambai", "tanda-terima", "toa", "senang"];

const kunci = (p: string) => `caldera:panduan:${p}`;

/** PRA-03: tampil otomatis pertama kali; bisa dibuka lagi lewat tombol "Cara pakai". */
export function PanduanTigaLangkah({ peran, otomatis = true }: { peran: "kades" | "warga"; otomatis?: boolean }) {
  const [tampil, setTampil] = useState(false);
  const [n, setN] = useState(0);
  const kartu = [...PANDUAN[peran], KARTU_LAYAR_UTAMA];

  useEffect(() => {
    // Saat ada kabar, panduan tidak membuka sendiri supaya kabarnya tidak terdorong ke bawah.
    if (otomatis && localStorage.getItem(kunci(peran)) !== "1") setTampil(true);
  }, [peran, otomatis]);

  function selesai() {
    localStorage.setItem(kunci(peran), "1");
    setTampil(false);
    setN(0);
  }

  if (!tampil) {
    return (
      <button type="button" className="tombol kedua kecil-t" style={{ justifySelf: "end" }} onClick={() => setTampil(true)}>
        <Ikon nama="info" />Cara pakai
      </button>
    );
  }

  const k = kartu[n];
  return (
    <section className="kartu tumpuk tengah" aria-label="Cara pakai" aria-live="polite">
      <Kenti key={n} pose={POSE[n] ?? "senang"} ukuran={104} className="naik-anim" />
      {k.gambar && <img src={k.gambar} alt="" style={{ maxWidth: "100%" }} />}
      <h2>{k.judul}</h2>
      <p style={{ margin: 0 }}>{k.teks}</p>
      <div aria-hidden="true" style={{ display: "flex", gap: 6, justifyContent: "center" }}>
        {kartu.map((_, i) => (
          <span key={i} style={{ width: 28, height: 6, borderRadius: 3, background: i === n ? "var(--kopi)" : "var(--garis)" }} />
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: n > 0 ? "1fr 1fr" : "1fr", gap: 12, width: "100%" }}>
        {n > 0 && <TombolBesar varian="kedua" onClick={() => setN(n - 1)}>Kembali</TombolBesar>}
        {n < kartu.length - 1 ? <TombolBesar onClick={() => setN(n + 1)}>Lanjut</TombolBesar> : <TombolBesar onClick={selesai}>Selesai</TombolBesar>}
      </div>
    </section>
  );
}
