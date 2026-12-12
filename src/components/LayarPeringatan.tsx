"use client";

import { useEffect, useRef, useState } from "react";
import { Atribusi } from "@/components/Atribusi";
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
        <header>
          {status !== "ACTUAL" && <p className="layar-label">{status === "SIMULASI" ? "SIMULASI, BUKAN STATUS RESMI" : "UJI COBA"}</p>}
          <h1 id="judul-layar">Kabar resmi baru</h1>
        </header>
        <div className="layar-isi" tabIndex={0}>
          <p className="layar-teks">{teksResmi}</p>
          <Atribusi atribusi={atribusi} />
          <p className="kecil">CALDERA bukan kanal peringatan resmi PVMBG.</p>
        </div>
        {galat && <p className="layar-label" role="alert">{galat}</p>}
        <TombolBesar autoFocus onClick={() => void sudahBaca()}>Saya sudah baca</TombolBesar>
        <button type="button" className="layar-tutup" onClick={tutup}>Tutup dulu</button>
      </div>
    </dialog>
  );
}
