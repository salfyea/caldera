"use client";

import { useState } from "react";
import { Ikon } from "@/components/Ikon";

/** Dua langkah supaya tautan konfirmasi baru dibuat saat memang akan dikirim. */
export function TombolWaKades({ url }: { url: string }) {
  const [isi, setIsi] = useState<{ teks: string; nomor: string; demo: boolean } | null>(null);
  const [pesan, setPesan] = useState("");

  async function siapkan() {
    setPesan("Menyiapkan pesan…");
    const r = await fetch(url, { cache: "no-store" }).catch(() => null);
    const j = r ? await r.json().catch(() => null) : null;
    if (!r?.ok) return setPesan(j?.error?.pesan ?? "Belum berhasil. Coba lagi.");
    setIsi(j);
    setPesan("");
  }

  if (!isi) {
    return (
      <div className="tumpuk">
        <button type="button" className="tombol kedua" onClick={siapkan}><Ikon nama="kirim" />WhatsApp kepala dusun</button>
        {pesan && <span className="kecil" role="status">{pesan}</span>}
      </div>
    );
  }
  const alamat = `https://wa.me/${isi.nomor}?text=${encodeURIComponent(isi.teks)}`;
  // Teks resmi tidak pernah dipotong: bila terlalu panjang untuk tautan, disalin lalu ditempel.
  const panjang = alamat.length > 2000;
  return (
    <div className="tumpuk">
      {panjang && (
        <button type="button" className="tombol kedua" onClick={() => navigator.clipboard.writeText(isi.teks).then(() => setPesan("Pesan disalin. Buka WhatsApp lalu tempel."), () => setPesan("Salin tidak diizinkan peramban."))}>
          <Ikon nama="dokumen" />Salin pesan
        </button>
      )}
      <a className="tombol utama" href={panjang ? `https://wa.me/${isi.nomor}` : alamat} target="_blank" rel="noopener noreferrer"><Ikon nama="kirim" />Buka WhatsApp</a>
      <span className="kecil">{isi.demo ? "Situs demo: nomor kepala dusun tidak dibuka, pilih kontaknya di WhatsApp." : "Pesan berisi tautan konfirmasi khusus kepala dusun ini."} Kamu yang menekan Kirim.</span>
      {pesan && <span className="kecil" role="status">{pesan}</span>}
    </div>
  );
}
