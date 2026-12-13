"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BingkaiHP } from "@/components/BingkaiHP";
import { Kenti } from "@/components/Merek";
import { NavPil } from "@/components/NavPil";
import { TombolCari } from "@/components/TombolCari";
import { BERKAS_APK } from "@/lib/cari";

const BAGIAN = [
  { label: "Untuk warga", href: "#warga" },
  { label: "Cara pasang", href: "#pasang" },
  { label: "Tim pencari", href: "#tim" },
];

/** Gambaran layar aplikasi; tulisannya disamakan dengan aplikasi Android (android/.../MainActivity.kt). */
function Layar({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="cari-contoh">
      <BingkaiHP label={label}><div className="cari-layar">{children}</div></BingkaiHP>
      <span className="kecil">{label}</span>
    </div>
  );
}
const Tombol = ({ utama, children }: { utama?: boolean; children: React.ReactNode }) => <span className={`cari-tombol${utama ? " utama" : ""}`}>{children}</span>;

export function Cari() {
  const [minta, setMinta] = useState<{ dusun: string | null; belum: boolean }>({ dusun: null, belum: false });
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    setMinta({ dusun: q.get("dusun"), belum: q.get("belum") === "1" });
  }, []);

  return (
    <>
      <NavPil tautan={BAGIAN} />
      <main className="siaga">
        <header className="siaga-kepala">
          <Kenti pose="waspada" ukuran={120} />
          <div>
            <h1>Belum sampai pos? Biar tim yang menemukanmu</h1>
            <p>Saat abu turun dan sinyal hilang, HP-mu masih bisa memberi tanda lewat Bluetooth. Tim pencari di dekatmu melihat perkiraan jarak dan arahnya.</p>
            <span className="chip">Prototipe, sudah diuji tim di ponsel</span>
          </div>
        </header>

        {minta.belum && <p className="kartu" role="alert"><strong>Aplikasi CALDERA belum terpasang di HP ini.</strong> Ikuti cara pasang di bawah.</p>}

        <section id="warga" className="siaga-seksi">
          <h2>Untuk warga</h2>
          <ol className="siaga-langkah">
            <li>Kalau bisa berjalan, tetap pergi ke titik kumpul.</li>
            <li>Kalau terjebak atau masih di jalan, buka aplikasi CALDERA, menu Radar, pilih dusun, lalu pancarkan sinyal.</li>
            <li>Kantongi HP. Kalau HP bergetar, tim sudah dekat: bersuara atau tiup peluit.</li>
            <li>Sampai di pos, tekan “Saya sudah sampai pos” supaya tim tidak mencarimu lagi.</li>
          </ol>
          <TombolCari kodeDusun={minta.dusun} />
          <div className="cari-deret">
            <Layar label="Gambaran layar: sebelum memancar">
              <strong className="besar">Nyalakan sinyal</strong>
              <span>Lokasi HP ini akan dipancarkan lewat Bluetooth dan bisa dibaca HP di sekitarmu.</span>
              <b>Kamu dari dusun mana?</b>
              <span className="cari-pilih">Cempaka ▾</span>
              <Tombol utama>Pancarkan: saya belum sampai</Tombol>
              <Tombol>Saya butuh bantuan</Tombol>
            </Layar>
            <Layar label="Gambaran layar: sedang memancar">
              <strong className="besar">Sinyal dipancarkan</strong>
              <span>Lokasi didapat. Biarkan aplikasi menyala, boleh dikantongi.</span>
              <b className="cari-dekat">Ada tim pencari di dekatmu. Bersuaralah atau bunyikan peluit.</b>
              <Tombol utama>Saya sudah sampai pos</Tombol>
              <Tombol>Saya butuh bantuan</Tombol>
              <Tombol>Matikan sinyal</Tombol>
            </Layar>
          </div>
        </section>

        <section id="pasang" className="siaga-seksi">
          <h2>Pasang sekarang, sebelum dibutuhkan</h2>
          <p style={{ margin: 0 }}>Saat kejadian bisa jadi tidak ada internet untuk mengunduh. Perlu HP Android 8 atau lebih baru.</p>
          <ol className="siaga-langkah">
            <li>{BERKAS_APK ? "Tekan tombol unduh di bawah." : "Minta berkas pemasang (APK) ke petugas desa atau kepala dusun."}</li>
            <li>Buka berkasnya, lalu izinkan pemasangan saat HP bertanya.</li>
            <li>Buka aplikasi CALDERA, pilih Warga atau Petugas, lalu izinkan Lokasi dan Bluetooth saat diminta.</li>
            <li>Coba sekali bersama keluarga, lalu matikan sinyalnya.</li>
          </ol>
          {BERKAS_APK && <a className="tombol utama" href={BERKAS_APK} download>Unduh CALDERA 0.7 (APK, 0,9 MB)</a>}
          {BERKAS_APK && <p className="kecil" style={{ margin: 0 }}>Versi prototipe. HP akan minta izin memasang aplikasi dari peramban; itu wajar karena belum ada di Play Store.</p>}
        </section>

        <section id="tim" className="siaga-seksi">
          <h2>Untuk tim pencari</h2>
          <p style={{ margin: 0 }}>Buka mode tim, lalu berjalan menyisir. Warga yang butuh bantuan ada di urutan atas. Arah hanya kira-kira kalau jaraknya sudah lebih kecil dari ketelitian GPS.</p>
          <TombolCari peran="tim" />
          <div className="cari-deret">
            <Layar label="Gambaran layar: mode tim">
              <strong className="besar">2 warga terdengar</strong>
              <svg viewBox="0 0 200 200" className="cari-radar" role="img" aria-label="Radar dengan dua titik warga">
                {[90, 60, 30].map((r) => <circle key={r} cx="100" cy="100" r={r} />)}
                <path d="M100 82l9 24-9-6-9 6z" className="saya" />
                <circle cx="138" cy="66" r="9" className="bantu" />
                <circle cx="62" cy="128" r="9" className="belum" />
              </svg>
              <span className="cari-temuan"><b>Butuh bantuan · Dusun Kamboja</b>± 40 m · timur laut</span>
              <span className="cari-temuan"><b>Belum sampai · Dusun Soka</b>± 60 m · barat daya</span>
              <Tombol>Berhenti mencari</Tombol>
            </Layar>
          </div>
        </section>

        <section className="siaga-seksi">
          <h2>Yang perlu diketahui</h2>
          <ul className="siaga-langkah">
            <li>Hanya terdengar oleh HP yang dekat dan memasang aplikasi ini. Jangkauannya bergantung pada kondisi sekitar.</li>
            <li>Selama memancar, lokasimu bisa dibaca HP di sekitar. Tanpa nama atau nomor HP, dan tidak dikirim ke server.</li>
            <li>Sinyalnya belum bisa dipastikan asli, dan mode tim tidak dikunci.</li>
            <li>Bukan pengganti petugas, HT, atau kanal peringatan resmi.</li>
          </ul>
        </section>
        <p className="kecil" style={{ textAlign: "center" }}>CALDERA bukan kanal peringatan resmi PVMBG. <Link href="/siaga">Kembali ke Siaga bencana</Link></p>
      </main>
    </>
  );
}
