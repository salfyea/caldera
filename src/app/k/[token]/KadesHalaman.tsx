"use client";

import Link from "next/link";
import { useState } from "react";
import { Atribusi } from "@/components/Atribusi";
import { Ikon } from "@/components/Ikon";
import { Kenti, Kepala } from "@/components/Merek";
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
      <Kepala atas="Kepala dusun" judul={data.dusun.nama} />
      <main className="halaman">
        <PenandaLuring waktu={disimpanPukul} />
        <PanduanTigaLangkah peran="kades" />

        {!k ? (
          <section className="tumpuk tengah" style={{ paddingTop: 16 }}>
            <Kenti pose="tidur" ukuran={170} className="ayun" alt="Kenti, maskot CALDERA, sedang tidur" />
            <h2 style={{ fontSize: 26 }}>Belum ada kabar baru.</h2>
            <p style={{ margin: 0 }}>Simpan halaman ini di layar utama supaya mudah dibuka saat ada kabar.</p>
          </section>
        ) : (
          <>
            <KartuStatusSaya status={k.tandaSaya} masuk={data.atribusi.waktuData} kode={k.kode} />
            <KotakTeksResmi teks={k.teksResmi} sha256={k.sha256} />
            <Atribusi atribusi={data.atribusi} />
            {galat && <p className="galat" role="alert">{galat}</p>}

            <section className="tumpuk" aria-label="Tanda terima">
              {k.tandaSaya === "BELUM" ? (
                <>
                  <TombolBesar disabled={status === "luring"} ikon={<Ikon nama="centang" ukuran={24} tebal={2.600} />} onClick={() => tekan("DITERIMA")}>
                    Saya sudah terima
                  </TombolBesar>
                  <TombolBesar disabled ikon={<Ikon nama="seru" />}>Sudah saya umumkan</TombolBesar>
                  <p className="kecil" style={{ margin: 0, textAlign: "center" }}>Tombol kedua terbuka setelah Anda menekan <b>Saya sudah terima</b>.</p>
                </>
              ) : (
                <>
                  <div className="tombol selesai"><Ikon nama="centang" ukuran={22} tebal={2.600} />Sudah terima</div>
                  {k.tandaSaya === "DITERIMA" ? (
                    <TombolBesar disabled={status === "luring"} ikon={<Ikon nama="toa" ukuran={24} />} onClick={() => tekan("DIUMUMKAN")}>Sudah saya umumkan</TombolBesar>
                  ) : (
                    <div className="tombol selesai umum"><Ikon nama="centang2" ukuran={24} />Sudah saya umumkan</div>
                  )}
                </>
              )}
              <p className="catatan">
                <Ikon nama="pesan" />
                <span>Tidak ada kuota internet? Balas SMS <b className="kode">YA {k.kode}</b>, lalu <b className="kode">SUDAH {k.kode}</b>.</span>
              </p>
            </section>

            <section className="tumpuk">
              <p className="label">Setelah menerima, lakukan ini</p>
              <nav className="daftar" aria-label="Menu kepala dusun">
                <Link className="baris" href={`/k/${token}/toa`}>
                  <span className="ubin"><Ikon nama="toa" ukuran={24} /></span>
                  <span><b>Buka Naskah Toa</b><span className="kecil">Huruf besar untuk dibacakan</span></span>
                  <Ikon nama="lanjut" />
                </Link>
                <button type="button" className="baris" onClick={() => setBagikan((b) => !b)} aria-expanded={bagikan}>
                  <span className="ubin"><Ikon nama="bagikan" ukuran={24} /></span>
                  <span><b>Bagikan ke grup WhatsApp</b><span className="kecil">Teks resmi utuh, siap dikirim</span></span>
                  <Ikon nama="lanjut" />
                </button>
                <Link className="baris" href={`/k/${token}/isian`}>
                  <span className="ubin"><Ikon nama="rumah" ukuran={24} /></span>
                  <span><b>Warga tanpa HP</b><span className="kecil">Catat rumah yang Anda beri tahu langsung</span></span>
                  <Ikon nama="lanjut" />
                </Link>
              </nav>
              {bagikan && <TombolBagikanWa teks={k.teksBagikanWa} />}
            </section>
          </>
        )}

        {data.dropping.filter((d) => !d.tiba).map((d) => (
          <KartuBantuanTiba
            key={d.id}
            dropping={d}
            endpoint={`/api/kades/${encodeURIComponent(token)}/dropping/${encodeURIComponent(d.id)}/konfirmasi`}
          />
        ))}
        <Link className="tombol kedua" href={`/k/${token}/notifikasi`}><Ikon nama="lonceng" />Kabar &amp; notifikasi HP</Link>
      </main>
    </>
  );
}
