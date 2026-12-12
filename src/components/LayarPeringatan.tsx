"use client";

import { Kenti } from "@/components/Merek";
import { useEffect, useRef, useState } from "react";
import { Atribusi } from "@/components/Atribusi";
import { Ikon } from "@/components/Ikon";
import { KotakTeksResmi } from "@/components/KotakTeksResmi";
import { TombolBesar } from "@/components/TombolBesar";
import type { AtribusiT } from "@/lib/schema";

type Props = { status: string; teksResmi: string; atribusi: AtribusiT; baca: () => Promise<void>; tutup: () => void };

/** Layar penuh untuk kabar yang belum dibaca di HP ini. Teks resmi tampil apa adanya. */
export function LayarPeringatan({ status, teksResmi, atribusi, baca, tutup }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [galat, setGalat] = useState("");

  useEffect(() => {
    const d = dialog.current;
    const lama = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    if (d && !d.open) d.showModal();
    // Hanya jalan bila peramban mengizinkan; sebagian HP menolak getar tanpa ketukan.
    navigator.vibrate?.([500, 200, 500, 200, 800]);
    return () => {
      document.body.style.overflow = lama;
      d?.close();
    };
  }, []);

  async function sudahBaca() {
    try {
      await baca();
      tutup();
    } catch {
      setGalat("Belum tercatat. Periksa sinyal, lalu tekan lagi.");
    }
  }

  return (
    <dialog ref={dialog} className="layar" aria-labelledby="judul-layar" onCancel={(e) => { e.preventDefault(); tutup(); }}>
      <div className="layar-bingkai">
        <header className="layar-atas">
          <span className="layar-kenti"><Kenti pose="toa" ukuran={96} /></span>
          {status !== "ACTUAL" && <p className="layar-label">{status === "SIMULASI" ? "SIMULASI, BUKAN STATUS RESMI" : "UJI COBA"}</p>}
          <h1 id="judul-layar">Kabar resmi baru</h1>
        </header>
        <div className="layar-isi">
          <KotakTeksResmi teks={teksResmi} />
          <Atribusi atribusi={atribusi} />
        </div>
        <div className="layar-bawah">
          {galat && <p className="galat" role="alert">{galat}</p>}
          <TombolBesar autoFocus ikon={<Ikon nama="centang" ukuran={22} />} onClick={() => void sudahBaca()}>Saya sudah baca</TombolBesar>
          <button type="button" className="layar-tutup" onClick={tutup}>Tutup dulu</button>
        </div>
      </div>
    </dialog>
  );
}
