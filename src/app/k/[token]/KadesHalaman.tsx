"use client";

import Link from "next/link";
import { useState } from "react";
import { Atribusi } from "@/components/Atribusi";
import { BannerSimulasi } from "@/components/BannerSimulasi";
import { KartuBantuanTiba } from "@/components/KartuBantuanTiba";
import { KartuStatusSaya } from "@/components/KartuStatusSaya";
import { KotakTeksResmi } from "@/components/KotakTeksResmi";
import { LayarStatus, PenandaLuring } from "@/components/StatusMuat";
import { PanduanTigaLangkah } from "@/components/PanduanTigaLangkah";
import { TombolBagikanWa } from "@/components/TombolBagikanWa";
import { TombolBesar } from "@/components/TombolBesar";
import { useKades } from "@/lib/useKades";

export function KadesHalaman({ token }: { token: string }) {
  const { data, status, disimpanPukul, kirimTanda } = useKades(token);
  const [galat, setGalat] = useState<string | null>(null);
  const [bagikan, setBagikan] = useState(false);

  if (!data || status === "memuat" || status === "tidak-berlaku" || status === "galat") {
    return <LayarStatus status={status === "siap" || status === "luring" ? "memuat" : status} />;
  }

  const k = data.kejadianAktif;

  async function tekan(jenis: "DITERIMA" | "DIUMUMKAN") {
    setGalat(null);
    try {
      await kirimTanda(jenis);
    } catch {
      setGalat("Belum tersimpan. Periksa sinyal, lalu tekan lagi.");
    }
  }

  return (
    <>
      <BannerSimulasi simulasi={k?.status === "SIMULASI"} tanggalAsliData={undefined} />
      <main className="halaman">
        <header>
          <p className="kecil" style={{ margin: 0 }}>Kepala dusun</p>
          <h1>{data.dusun.nama}</h1>
        </header>
        <PenandaLuring waktu={disimpanPukul} />
        <PanduanTigaLangkah peran="kades" />
        <Link className="tombol kedua" href={`/k/${token}/notifikasi`}>Kabar & notifikasi HP</Link>

        {data.dropping.filter((d) => !d.tiba).map((d) => (
          <KartuBantuanTiba
            key={d.id}
            dropping={d}
            endpoint={`/api/kades/${encodeURIComponent(token)}/dropping/${encodeURIComponent(d.id)}/konfirmasi`}
          />
        ))}

        {!k ? (
          <section className="kartu tumpuk">
            <strong>Belum ada kabar baru.</strong>
            <span>Simpan halaman ini di layar utama.</span>
          </section>
        ) : (
          <>
            <KotakTeksResmi teks={k.teksResmi} />
            <Atribusi atribusi={data.atribusi} />
            <KartuStatusSaya status={k.tandaSaya} />
            {galat && <p className="galat" role="alert">{galat}</p>}

            <div className="tumpuk">
              <TombolBesar
                varian={k.tandaSaya === "BELUM" ? "utama" : "kedua"}
                disabled={k.tandaSaya !== "BELUM" || status === "luring"}
                ikon="✓"
                onClick={() => tekan("DITERIMA")}
              >
                Saya sudah terima
              </TombolBesar>
              <TombolBesar
                varian={k.tandaSaya === "DITERIMA" ? "utama" : "kedua"}
                disabled={k.tandaSaya === "BELUM" || k.tandaSaya === "DIUMUMKAN" || status === "luring"}
                ikon="✓✓"
                onClick={() => tekan("DIUMUMKAN")}
              >
                Sudah saya umumkan
              </TombolBesar>
              {k.tandaSaya === "BELUM" && (
                <p className="kecil" style={{ margin: 0 }}>Tekan “Saya sudah terima” dulu.</p>
              )}
            </div>

            <nav className="tumpuk" aria-label="Menu kepala dusun">
              <Link className="tombol kedua" href={`/k/${token}/toa`}>Buka Naskah Toa</Link>
              <TombolBesar varian="kedua" onClick={() => setBagikan((b) => !b)} aria-expanded={bagikan}>
                Bagikan ke grup WhatsApp
              </TombolBesar>
              {bagikan && <TombolBagikanWa teks={k.teksBagikanWa} />}
              <Link className="tombol kedua" href={`/k/${token}/isian`}>Warga tanpa HP</Link>
            </nav>
          </>
        )}
      </main>
    </>
  );
}
