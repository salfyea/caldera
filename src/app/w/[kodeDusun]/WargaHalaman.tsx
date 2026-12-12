"use client";

import { Sapa } from "@/components/Sapa";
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
import { jamWib } from "@/lib/waktu";

const KUNCI_KENALAN = "caldera:kenalan-selesai";
const kunciLayar = (kejadianId: string) => `caldera:layar:${kejadianId}`;

export function WargaHalaman({ kodeDusun }: { kodeDusun: string }) {
  const { data, status, disimpan, sudah, catat } = useWarga(kodeDusun);
  const [privasi, setPrivasi] = useState<boolean | null>(null);
  const [galat, setGalat] = useState<string | null>(null);

  useEffect(() => { localStorage.setItem("caldera:dusun", kodeDusun); }, [kodeDusun]);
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
    return <main className="halaman tengah" style={{ paddingTop: 40 }}><div role="status"><Sapa pose="menunggu" ukuran={120} tengah>Memuat kabar…</Sapa></div></main>;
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

        {!kabar ? (
          <div className="tumpuk tengah"><Kenti pose="tidur" ukuran={150} className="ayun" alt="Kenti, maskot CALDERA, sedang tidur" /><h2>Belum ada kabar baru.</h2></div>
        ) : (
          <>
            <section className="kartu baris-ikon" role="status">
              <span className="ubin"><Ikon nama={sudah.BACA ? "centang" : "toa"} ukuran={24} /></span>
              <div>
                <strong>{sudah.BACA ? "Sudah Anda baca" : "Ada kabar resmi baru"}</strong>
                <span className="kecil">Masuk {jamWib(data.atribusi.waktuData)}{sudah.DI_TITIK_KUMPUL ? " · Anda sudah di titik kumpul" : ""}</span>
              </div>
            </section>
            <KotakTeksResmi teks={kabar.teksResmi} sha256={kabar.sha256} />
            <Atribusi atribusi={data.atribusi} />
          </>
        )}

        <section className="tumpuk" aria-labelledby="judul-kumpul">
          <h2 id="judul-kumpul">Titik kumpul yang ditetapkan BPBD</h2>
          {data.titikKumpul.length === 0 ? (
            <Sapa pose="menunggu">Belum ada titik kumpul yang ditetapkan BPBD.</Sapa>
          ) : (
            data.titikKumpul.map((t) => (
              <article key={t.nama} className="kartu baris-ikon">
                <span className="ubin"><Ikon nama="pin" ukuran={24} /></span>
                <div>
                  <strong>{t.nama}</strong>
                  <a className="tautan-kecil" href={`https://www.openstreetmap.org/?mlat=${t.lat}&mlon=${t.lng}#map=17/${t.lat}/${t.lng}`} target="_blank" rel="noopener noreferrer">Buka di peta</a>
                </div>
              </article>
            ))
          )}
        </section>

        <TitikAmbil titik={data.titikAmbil} />
        <Link className="tombol kedua" href={`/w/${kodeDusun}/notifikasi`}><Ikon nama="lonceng" />Kabar &amp; notifikasi HP</Link>
        <a className="tombol kedua" href="/siaga">Siapkan tas siaga dan pelajari langkahnya</a>
        <PanduanTigaLangkah peran="warga" otomatis={!kabar} />
        <Link className="tautan-kecil" href="/mulai?pilih=1" style={{ justifyContent: "center" }}>Ganti dusun</Link>

        {kabar && !(sudah.BACA && sudah.DI_TITIK_KUMPUL) && (
          <div className="bilah-aksi">
            {galat && <p className="galat" role="alert">{galat}</p>}
            {!sudah.BACA ? (
              <TombolBesar ikon={<Ikon nama="centang" ukuran={22} />} disabled={status === "luring"} onClick={() => tekan("BACA")}>Saya sudah baca</TombolBesar>
            ) : (
              <TombolBesar ikon={<Ikon nama="pin" />} disabled={status === "luring"} onClick={() => tekan("DI_TITIK_KUMPUL")}>Saya sudah di titik kumpul</TombolBesar>
            )}
          </div>
        )}
      </main>
    </>
  );
}
