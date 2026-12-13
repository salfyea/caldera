"use client";

import { useState } from "react";
import { Sapa } from "@/components/Sapa";
import { TombolBesar } from "@/components/TombolBesar";
import { kirim, useData } from "@/lib/useData";

type Res = { latihan: { kode: string; tanda: "BELUM" | "DITERIMA" | "DIUMUMKAN" } | null };

/** Kartu latihan di halaman kepala dusun. Terpisah dari kartu kejadian supaya tidak tertukar. */
export function LatihanKades({ token }: { token: string }) {
  const url = `/api/kades/${encodeURIComponent(token)}/latihan`;
  const d = useData<Res>(url, 15);
  const [galat, setGalat] = useState<string | null>(null);
  const l = d.data?.latihan;
  if (!l) return null;
  async function tekan(jenis: "DITERIMA" | "DIUMUMKAN") {
    setGalat(null);
    try {
      await kirim(url, { jenis });
      d.muat();
    } catch (e) {
      setGalat(e instanceof Error ? e.message : "Belum tersimpan, tekan lagi.");
    }
  }
  return (
    <section className="urut kartu tumpuk latihan" style={{ order: 0 }} aria-label="Latihan">
      <strong style={{ fontSize: 20 }}>UJI · Ini latihan, bukan kejadian</strong>
      <Sapa pose="toa" ukuran={56}>{l.tanda === "DIUMUMKAN" ? "Hebat, latihan selesai untuk dusunmu!" : "Jawab seperti saat kejadian sungguhan."}</Sapa>
      {l.tanda === "BELUM" && <TombolBesar onClick={() => tekan("DITERIMA")}>Saya sudah terima (latihan)</TombolBesar>}
      {l.tanda === "DITERIMA" && <TombolBesar onClick={() => tekan("DIUMUMKAN")}>Sudah saya umumkan (latihan)</TombolBesar>}
      {galat && <p className="galat" role="alert">{galat}</p>}
    </section>
  );
}
