"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Atribusi } from "@/components/Atribusi";
import { Ikon } from "@/components/Ikon";
import { KenalanWarga } from "@/components/KenalanWarga";
import { LayarPeringatan } from "@/components/LayarPeringatan";
import { Kenti, Kepala } from "@/components/Merek";
import { KotakTeksResmi } from "@/components/KotakTeksResmi";
import { PanduanTigaLangkah } from "@/components/PanduanTigaLangkah";
import { PenandaLuring } from "@/components/StatusMuat";
import { TitikAmbil } from "@/components/TitikAmbil";
import { TombolBesar } from "@/components/TombolBesar";
import { useWarga } from "@/lib/useWarga";

const KUNCI_KENALAN = "caldera:kenalan-selesai";
const kunciLayar = (kejadianId: string) => `caldera:layar:${kejadianId}`;

export function WargaHalaman({ kodeDusun }: { kodeDusun: string }) {
  const { data, status, disimpan, sudah, catat } = useWarga(kodeDusun);
  const [privasi, setPrivasi] = useState<boolean | null>(null);
  const [galat, setGalat] = useState<string | null>(null);

  useEffect(() => {
    // Dibuka dari ketukan notifikasi: kabarnya dulu, perkenalan tidak menghalangi.
    const dariNotifikasi = new URLSearchParams(window.location.search).get("dari") === "notifikasi";
    setPrivasi(!dariNotifikasi && localStorage.getItem(KUNCI_KENALAN) !== "1");
  }, []);

  const [layar, setLayar] = useState<string | null>(null);
  useEffect(() => {
    const k = data?.kabar;
    if (status !== "siap" || !k) return;
    if (localStorage.getItem(kunciLayar(k.kejadianId)) === "1" || localStorage.getItem(`caldera:baca:${k.kejadianId}:BACA`) === "1") return;
    setLayar(k.kejadianId);
  }, [data, status]);

  function tutupLayar(kejadianId: string) {
    localStorage.setItem(kunciLayar(kejadianId), "1"); // sekali per kabar di HP ini
    setLayar(null);
  }

  if (privasi) {
    return (
      <KenalanWarga
        kodeDusun={kodeDusun}
        selesai={() => {
          localStorage.setItem(KUNCI_KENALAN, "1");
          setPrivasi(false);
        }}
      />
    );
  }

  if (status === "memuat" || privasi === null) {
    return <main className="halaman"><p className="kartu" role="status">Memuat kabar…</p></main>;
  }
  if (status === "tidak-ada") {
    return <main className="halaman"><p className="kartu" role="alert"><strong>Dusun tidak ditemukan.</strong> Minta tautan terbaru dari kepala dusun.</p></main>;
  }
  if (status === "galat" || !data) {
    return <main className="halaman"><p className="kartu" role="alert">Kabar belum bisa dimuat. Periksa sinyal, lalu buka lagi tautan ini.</p></main>;
  }

  const kabar = data.kabar;

  async function tekan(jenis: "BACA" | "DI_TITIK_KUMPUL") {
    setGalat(null);
    try {
      await catat(jenis);
    } catch {
      setGalat("Belum tercatat. Periksa sinyal, lalu tekan lagi.");
    }
  }

  return (
    <>
      {kabar && layar === kabar.kejadianId && (
        <LayarPeringatan key={kabar.kejadianId} status={kabar.status} teksResmi={kabar.teksResmi} atribusi={data.atribusi} baca={() => catat("BACA")} tutup={() => tutupLayar(kabar.kejadianId)} />
      )}
      <Kepala atas="Kabar Warga" judul={data.dusun.nama} />
      <main className="halaman">
        <PenandaLuring waktu={disimpan} />
        <PanduanTigaLangkah peran="warga" />

        {!kabar ? (
          <div className="tumpuk tengah"><Kenti pose="tidur" ukuran={160} className="ayun" alt="Kenti, maskot CALDERA, sedang tidur" /><h2>Belum ada kabar baru.</h2></div>
        ) : (
          <>
            <KotakTeksResmi teks={kabar.teksResmi} sha256={kabar.sha256} />
            <Atribusi atribusi={data.atribusi} />
            {galat && <p className="galat" role="alert">{galat}</p>}
            <div className="tumpuk">
              <TombolBesar
                ikon={<Ikon nama="centang" ukuran={24} />}
                disabled={sudah.BACA || status === "luring"}
                onClick={() => tekan("BACA")}
              >
                {sudah.BACA ? "Terima kasih, sudah tercatat" : "Saya sudah baca"}
              </TombolBesar>
              {sudah.BACA && (
                <TombolBesar
                  varian="kedua"
                  ikon={<Ikon nama="pin" />}
                  disabled={sudah.DI_TITIK_KUMPUL || status === "luring"}
                  onClick={() => tekan("DI_TITIK_KUMPUL")}
                >
                  {sudah.DI_TITIK_KUMPUL ? "Terima kasih, sudah tercatat" : "Saya sudah di titik kumpul"}
                </TombolBesar>
              )}
            </div>
          </>
        )}

        <section className="tumpuk" aria-labelledby="judul-kumpul">
          <h2 id="judul-kumpul">Titik kumpul yang ditetapkan BPBD</h2>
          {data.titikKumpul.length === 0 ? (
            <p className="kartu">Belum ada titik kumpul yang ditetapkan BPBD.</p>
          ) : (
            <ul className="kartu" style={{ margin: 0, paddingLeft: 20 }}>
              {data.titikKumpul.map((t) => (
                <li key={t.nama}>{t.nama}</li>
              ))}
            </ul>
          )}
        </section>

        <TitikAmbil titik={data.titikAmbil} />
        <Link className="tombol kedua" href={`/w/${kodeDusun}/notifikasi`}><Ikon nama="lonceng" />Kabar &amp; notifikasi HP</Link>
      </main>
    </>
  );
}
