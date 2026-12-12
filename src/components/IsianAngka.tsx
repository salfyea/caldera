"use client";

import { useState } from "react";
import { Ikon } from "./Ikon";
import { TombolBesar } from "./TombolBesar";

export function IsianAngka({
  awal,
  max,
  onSimpan,
}: {
  awal: number;
  max: number;
  onSimpan: (nilai: number) => Promise<void>;
}) {
  const [nilai, setNilai] = useState(awal);
  const [sedang, setSedang] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);
  const valid = Number.isInteger(nilai) && nilai >= 0 && nilai <= max;

  const atur = (n: number) => setNilai(Math.min(max, Math.max(0, Math.trunc(n) || 0)));

  async function simpan() {
    if (!valid) return;
    setSedang(true);
    setGalat(null);
    try {
      await onSimpan(nilai);
    } catch (e) {
      setGalat(e instanceof Error ? e.message : "Gagal menyimpan. Coba lagi.");
    } finally {
      setSedang(false);
    }
  }

  return (
    <div className="tumpuk">
      <div className="baris-angka">
        <button type="button" aria-label="Kurangi satu" onClick={() => atur(nilai - 1)} disabled={nilai <= 0}>−</button>
        <input
          className="angka-besar"
          inputMode="numeric"
          pattern="[0-9]*"
          aria-label="Jumlah rumah"
          value={String(nilai)}
          onChange={(e) => atur(Number(e.target.value.replace(/\D/g, "")))}
        />
        <button type="button" aria-label="Tambah satu" onClick={() => atur(nilai + 1)} disabled={nilai >= max}>+</button>
      </div>
      <p className="kecil" style={{ margin: 0, textAlign: "center" }}>Paling banyak {max} rumah</p>
      {galat && <p className="galat" role="alert">{galat}</p>}
      <TombolBesar onClick={simpan} disabled={!valid || sedang} ikon={<Ikon nama="centang" ukuran={24} />}>
        {sedang ? "Menyimpan…" : "Simpan"}
      </TombolBesar>
    </div>
  );
}
