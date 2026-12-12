"use client";

import { useState } from "react";
import { Ikon } from "./Ikon";
import { TombolBesar } from "./TombolBesar";

const BATAS_URL = 2000;

/** SAAT-08: wa.me tanpa API. Teks resmi tidak pernah dipotong. */
export function TombolBagikanWa({ teks, label = "Bagikan ke grup WhatsApp" }: { teks: string; label?: string }) {
  const [tersalin, setTersalin] = useState(false);
  const url = `https://wa.me/?text=${encodeURIComponent(teks)}`;
  const terlaluPanjang = url.length > BATAS_URL;
  const bisaShare = typeof navigator !== "undefined" && typeof navigator.share === "function";

  async function salin() {
    try {
      await navigator.clipboard.writeText(teks);
      setTersalin(true);
    } catch {
      setTersalin(false);
    }
  }

  return (
    <div className="tumpuk">
      <p className="kecil" style={{ margin: 0 }}>Ini yang akan dikirim ke grup:</p>
      <div className="pratinjau">{teks}</div>
      {terlaluPanjang ? (
        <>
          <TombolBesar onClick={salin} ikon={<Ikon nama="dokumen" />}>
            {tersalin ? "Teks sudah disalin" : "Salin teks"}
          </TombolBesar>
          <a className="tombol kedua" href="https://wa.me/" target="_blank" rel="noopener noreferrer">
            Buka WhatsApp, lalu tempel
          </a>
        </>
      ) : (
        <a className="tombol utama" href={url} target="_blank" rel="noopener noreferrer">
          {label}
        </a>
      )}
      {bisaShare && !terlaluPanjang && (
        <TombolBesar varian="kedua" onClick={() => navigator.share({ text: teks }).catch(() => {})}>
          Bagikan lewat aplikasi lain
        </TombolBesar>
      )}
    </div>
  );
}
