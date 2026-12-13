"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Jendela rincian memakai <dialog> bawaan: Esc, fokus, dan latar gelap sudah ditangani peramban. */
export function Jendela({ atas, judul, sub, onTutup, children }: { atas?: ReactNode; judul: string; sub?: string; onTutup: () => void; children: ReactNode }) {
  const el = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (el.current && !el.current.open) el.current.showModal();
  }, []);
  return (
    <dialog ref={el} className="jendela" aria-label={judul} onClose={onTutup} onClick={(e) => e.target === el.current && el.current?.close()}>
      <div className="jendela-isi">
        <header>
          <div style={{ minWidth: 0 }}>
            {atas && <div className="jendela-atas">{atas}</div>}
            <h2>{judul}</h2>
            {sub && <span className="kecil">{sub}</span>}
          </div>
          <button type="button" className="jendela-tutup" onClick={() => el.current?.close()} aria-label="Tutup">✕</button>
        </header>
        {children}
      </div>
    </dialog>
  );
}
