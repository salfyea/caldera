"use client";

import Link from "next/link";
import { useState } from "react";
import { Atribusi } from "@/components/Atribusi";
import { Ikon } from "@/components/Ikon";
import { Kenti, Kepala } from "@/components/Merek";
import { KartuBantuanTiba } from "@/components/KartuBantuanTiba";
import { KartuStatusSaya } from "@/components/KartuStatusSaya";
import { KartuCuaca } from "@/components/KartuCuaca";
import { AbsenWarga } from "@/components/AbsenWarga";
import { BagikanPosisi } from "@/components/BagikanPosisi";
import { KotakTeksResmi } from "@/components/KotakTeksResmi";
import { LatihanKades } from "@/components/LatihanKades";
import { LayarStatus, PenandaLuring } from "@/components/StatusMuat";
import { PanduanTigaLangkah } from "@/components/PanduanTigaLangkah";
import { TombolBagikanWa } from "@/components/TombolBagikanWa";
import { TombolBesar } from "@/components/TombolBesar";
import { useKades } from "@/lib/useKades";
import { beritahu } from "@/lib/beritahu";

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
      beritahu.sukses(jenis === "DITERIMA" ? "Tanda terima terkirim" : "Tanda diumumkan terkirim", "BPBD melihatnya di Peta Diam.");
    } catch {
      setGalat("Belum tersimpan. Periksa sinyal, lalu tekan lagi.");
    }
  }

  return (
    <>
      <Kepala lebar atas="Kepala dusun" judul={data.dusun.nama} kanan={
        <div className="kepala-desktop-saja" style={{ alignItems: "center", gap: 16 }}>
          <span className="kecil">{data.dusun.jumlahRumah} rumah</span>
          <Kenti pose={!k ? "tidur" : k.tandaSaya === "BELUM" ? "waspada" : "tanda-terima"} ukuran={64} />
        </div>
      } />
      <main className="halaman-peran">
        <div className="kolom-utama">
          {disimpanPukul && <div className="urut" style={{ order: 0 }}><PenandaLuring waktu={disimpanPukul} /></div>}
          <LatihanKades token={token} />
          <div className="urut" style={{ order: 5 }}><BagikanPosisi url={`/api/kades/${encodeURIComponent(token)}/posisi`} /></div>
          <div className="urut" style={{ order: 5 }}><AbsenWarga url={`/api/kades/${encodeURIComponent(token)}/absen`} /></div>
          {!k ? (
            <section className="urut tengah" style={{ order: 2, paddingTop: 16 }}>
              <Kenti pose="tidur" ukuran={170} alt="Kenti, maskot CALDERA, sedang tidur" />
              <h2 style={{ fontSize: 26 }}>Belum ada kabar baru</h2>
              <p style={{ margin: 0 }}>Simpan halaman ini di layar utama supaya mudah dibuka saat ada kabar.</p>
            </section>
          ) : (
            <>
              <div className="urut" style={{ order: 2 }}>
                <KotakTeksResmi teks={k.teksResmi} sha256={k.sha256} />
                <Atribusi atribusi={data.atribusi} />
              </div>
              <section className="urut" style={{ order: 6 }}>
                <p className="label">Setelah menerima, lakukan ini</p>
                <nav className="daftar" aria-label="Menu kepala dusun">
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
            <div key={d.id} className="urut" style={{ order: 7 }}>
              <KartuBantuanTiba dropping={d} endpoint={`/api/kades/${encodeURIComponent(token)}/dropping/${encodeURIComponent(d.id)}/konfirmasi`} />
            </div>
          ))}
        </div>

        <aside className="kolom-samping" aria-label="Tanda terima">
          {k && (
            <>
              <div className="urut" style={{ order: 1 }}><KartuStatusSaya status={k.tandaSaya} masuk={data.atribusi.waktuData} kode={k.kode} /></div>
              <div className="urut urut-bilah" style={{ order: 3 }}>
                {galat && <p className="galat" role="alert">{galat}</p>}
                <section className="bilah-aksi" style={{ margin: "0 -16px" }} aria-label="Tombol tanda terima">
                  {k.tandaSaya === "BELUM" ? (
                    <>
                      <TombolBesar disabled={status === "luring"} ikon={<Ikon nama="centang" ukuran={24} tebal={2.6} />} onClick={() => tekan("DITERIMA")}>
                        Saya sudah terima
                      </TombolBesar>
                      <TombolBesar disabled ikon={<Ikon nama="seru" />}>Sudah saya umumkan</TombolBesar>
                    </>
                  ) : (
                    <>
                      <div className="tombol selesai naik-anim"><Ikon nama="centang" ukuran={22} tebal={2.6} />Sudah terima</div>
                      {k.tandaSaya === "DITERIMA" ? (
                        <TombolBesar disabled={status === "luring"} ikon={<Ikon nama="toa" ukuran={24} />} onClick={() => tekan("DIUMUMKAN")}>Sudah saya umumkan</TombolBesar>
                      ) : (
                        <div className="tombol selesai umum naik-anim"><Ikon nama="centang2" ukuran={24} />Sudah saya umumkan</div>
                      )}
                    </>
                  )}
                </section>
              </div>
              <div className="urut" style={{ order: 4 }}>
                <p className="catatan">
                  <Ikon nama="pesan" />
                  <span>Tidak ada internet? Kabari petugas lewat HT atau telepon, sebut kode <b className="kode">{k.kode}</b>.</span>
                </p>
              </div>
            </>
          )}
          <KartuCuaca order={5} />
          <div className="urut panduan-desktop" style={{ order: 8 }}>
            <Link className="tombol kedua" href={`/k/${token}/notifikasi`}><Ikon nama="lonceng" />Kabar &amp; notifikasi HP</Link>
            <PanduanTigaLangkah peran="kades" otomatis={!k} />
          </div>
        </aside>
      </main>
    </>
  );
}
