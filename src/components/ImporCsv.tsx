"use client";

import { useState } from "react";
import { Ikon } from "@/components/Ikon";
import { kirim } from "@/lib/useData";

type Hasil = { jenis: "dusun" | "kontak"; masuk: number; ditolak: { baris: number; alasan: string }[] };

const CONTOH = {
  dusun: "kode,nama,lat,lng,jumlah_rumah,urutan_kirim\nDSN13,Dusun Contoh (fiktif),-8.18,113.03,40,13\n",
  kontak: "dusun_kode,peran,nama,nomor,urutan\nDSN13,R4,Nama Contoh (fiktif),+620000000000,1\n",
};

export function ImporCsv() {
  const [hasil, setHasil] = useState<Hasil | null>(null);
  const [galat, setGalat] = useState<string | null>(null);
  const [sibuk, setSibuk] = useState(false);

  async function unggah(berkas: File | undefined) {
    if (!berkas) return;
    setHasil(null);
    setGalat(null);
    setSibuk(true);
    try {
      if (berkas.size > 100_000) throw new Error("Berkas maksimal 100 KB");
      setHasil(await kirim<Hasil>("/api/desa/impor", { csv: await berkas.text() }));
    } catch (e) {
      setGalat(e instanceof Error ? e.message : "Gagal mengunggah");
    } finally {
      setSibuk(false);
    }
  }

  return (
    <details className="lipat kartu impor">
      <summary><Ikon nama="info" />Impor data dusun atau kontak (CSV)</summary>
      <div className="tumpuk" style={{ paddingTop: 10 }}>
        <p className="kecil" style={{ margin: 0 }}>Unggah dusun dulu, lalu kontaknya. Kode yang sudah ada akan diperbarui. Jangan memasukkan data warga.</p>
        <div className="impor-langkah">
          <section>
            <h3><span>1</span>Unduh contoh</h3>
            {(["dusun", "kontak"] as const).map((j) => (
              <a key={j} className="impor-contoh" download={`contoh-${j}.csv`} href={`data:text/csv;charset=utf-8,${encodeURIComponent(CONTOH[j])}`}>
                <b>contoh-{j}.csv</b>
                <span className="kecil">{CONTOH[j].split("\n")[0].replaceAll(",", ", ")}</span>
              </a>
            ))}
          </section>
          <section>
            <h3><span>2</span>Unggah berkas</h3>
            <label className="impor-taruh">
              <input type="file" accept=".csv,text/csv" disabled={sibuk} onChange={(e) => { void unggah(e.target.files?.[0]); e.target.value = ""; }} />
              <b>{sibuk ? "Mengunggah…" : "Pilih berkas CSV"}</b>
              <span className="kecil">atau tarik ke kotak ini, maksimal 100 KB</span>
            </label>
          </section>
        </div>
        {galat && <p className="galat" role="alert">{galat}</p>}
        {hasil && (
          <div role="status">
            <p style={{ margin: 0 }}><strong>{hasil.masuk} {hasil.jenis} masuk, {hasil.ditolak.length} ditolak.</strong></p>
            {hasil.ditolak.length > 0 && <ul>{hasil.ditolak.map((d) => <li key={`${d.baris}-${d.alasan}`}>Baris {d.baris}: {d.alasan}</li>)}</ul>}
          </div>
        )}
      </div>
    </details>
  );
}
