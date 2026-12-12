"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Atribusi } from "@/components/Atribusi";
import { BannerSimulasi } from "@/components/BannerSimulasi";
import { KotakTeksResmi } from "@/components/KotakTeksResmi";
import { PanduanTigaLangkah } from "@/components/PanduanTigaLangkah";
import { PenandaLuring } from "@/components/StatusMuat";
import { TitikAmbil } from "@/components/TitikAmbil";
import { TombolBesar } from "@/components/TombolBesar";
import { useWarga } from "@/lib/useWarga";

const KUNCI_PRIVASI = "caldera:privasi-dilihat";

export function WargaHalaman({ kodeDusun }: { kodeDusun: string }) {
  const { data, status, disimpan, sudah, catat } = useWarga(kodeDusun);
  const [privasi, setPrivasi] = useState<boolean | null>(null);
  const [galat, setGalat] = useState<string | null>(null);

  useEffect(() => {
    setPrivasi(localStorage.getItem(KUNCI_PRIVASI) !== "1");
  }, []);

  if (privasi) {
    return (
      <main className="halaman">
        <h1>Sebelum mulai</h1>
        <p className="kartu">
          Halaman ini tidak meminta nama, nomor HP, atau lokasi Anda. Kami hanya menghitung berapa HP yang sudah membaca.
        </p>
        <TombolBesar
          onClick={() => {
            localStorage.setItem(KUNCI_PRIVASI, "1");
            setPrivasi(false);
          }}
        >
          Saya mengerti
        </TombolBesar>
      </main>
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
      <BannerSimulasi simulasi={data.atribusi.simulasi} />
      <main className="halaman">
        <header>
          <p className="kecil" style={{ margin: 0 }}>Kabar Warga</p>
          <h1>{data.dusun.nama}</h1>
        </header>
        <PenandaLuring waktu={disimpan} />
        <PanduanTigaLangkah peran="warga" />
        <Link className="tombol kedua" href={`/w/${kodeDusun}/notifikasi`}>Kabar & notifikasi HP</Link>

        {!kabar ? (
          <p className="kartu">Belum ada kabar baru.</p>
        ) : (
          <>
            <KotakTeksResmi teks={kabar.teksResmi} />
            <Atribusi atribusi={data.atribusi} />
            {galat && <p className="galat" role="alert">{galat}</p>}
            <div className="tumpuk">
              <TombolBesar
                ikon={sudah.BACA ? "✓" : undefined}
                disabled={sudah.BACA || status === "luring"}
                onClick={() => tekan("BACA")}
              >
                {sudah.BACA ? "Terima kasih, sudah tercatat" : "Saya sudah baca"}
              </TombolBesar>
              {sudah.BACA && (
                <TombolBesar
                  varian="kedua"
                  ikon={sudah.DI_TITIK_KUMPUL ? "✓" : undefined}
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
          <h2 id="judul-kumpul" style={{ margin: 0, fontSize: 20 }}>Titik kumpul yang ditetapkan BPBD</h2>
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
      </main>
    </>
  );
}
