"use client";

import { useEffect, useState } from "react";
import { Kenti } from "@/components/Merek";
import { TombolBesar } from "@/components/TombolBesar";
import { SaklarNotifikasi } from "@/components/SaklarNotifikasi";

type AcaraPasang = Event & { prompt: () => Promise<void> };

/** Perkenalan warga saat pertama membuka halaman dusun: privasi, pasang di layar utama, notifikasi. */
export function KenalanWarga({ kodeDusun, selesai }: { kodeDusun: string; selesai: () => void }) {
  const [langkah, setLangkah] = useState(1);
  const [pasang, setPasang] = useState<AcaraPasang | null>(null);
  const [terpasang, setTerpasang] = useState(false);
  const [iphone, setIphone] = useState(false);
  const [aktif, setAktif] = useState(false);

  useEffect(() => {
    setTerpasang(window.matchMedia("(display-mode: standalone)").matches);
    setIphone(/iPhone|iPad|iPod/.test(navigator.userAgent));
    const tangkap = (e: Event) => {
      e.preventDefault();
      setPasang(e as AcaraPasang);
    };
    const sudah = () => setTerpasang(true);
    window.addEventListener("beforeinstallprompt", tangkap);
    window.addEventListener("appinstalled", sudah);
    return () => {
      window.removeEventListener("beforeinstallprompt", tangkap);
      window.removeEventListener("appinstalled", sudah);
    };
  }, []);

  return (
    <main className="halaman tengah kenalan" style={{ paddingTop: 32 }}>
      <div key={langkah} className="kenalan-langkah">
      <p className="kecil" role="status">Langkah {langkah} dari 3</p>

      {langkah === 1 && (
        <>
          <Kenti pose="melambai" ukuran={180} className="naik-anim" alt="Kenti melambai" />
          <h1>Sebelum mulai</h1>
          <p className="kartu">Di sini Anda membaca kabar resmi untuk dusun Anda, titik kumpul, dan titik ambil bantuan.</p>
          <p className="kartu">Teks resmi bisa dibaca siapa saja. Untuk melapor sudah aman, daftar dengan nomor HP supaya kepala dusun tahu siapa yang perlu dicari.</p>
          <TombolBesar onClick={() => setLangkah(2)}>Saya mengerti</TombolBesar>
        </>
      )}

      {langkah === 2 && (
        <>
          <h1>Pasang di layar utama</h1>
          {terpasang ? (
            <p className="kartu">Aplikasi sudah terpasang di HP ini.</p>
          ) : pasang ? (
            <>
              <p className="kartu">Supaya bisa dibuka seperti aplikasi biasa, tanpa mencari tautannya lagi.</p>
              <TombolBesar onClick={() => void pasang.prompt()}>Pasang aplikasi</TombolBesar>
            </>
          ) : iphone ? (
            <p className="kartu">Di Safari: ketuk tombol <strong>Bagikan</strong>, pilih <strong>Tambahkan ke Layar Utama</strong>, lalu buka CALDERA dari ikon barunya.</p>
          ) : (
            <p className="kartu">Di Chrome: ketuk menu <strong>⋮</strong>, lalu pilih <strong>Tambahkan ke layar utama</strong> atau <strong>Instal aplikasi</strong>.</p>
          )}
          <TombolBesar varian="kedua" onClick={() => setLangkah(3)}>Lanjut</TombolBesar>
        </>
      )}

      {langkah === 3 && (
        <>
          <h1>Nyalakan notifikasi</h1>
          <p className="kartu">HP Anda akan berbunyi saat ada kabar baru. Untuk notifikasi, yang disimpan hanya alamat notifikasi HP ini.</p>
          <p className="kartu">Notifikasi butuh internet. Tetap perhatikan sirene, kentongan, dan arahan petugas.</p>
          <SaklarNotifikasi pushEndpoint={`/api/warga/${encodeURIComponent(kodeDusun)}/push`} saatAktif={() => setAktif(true)} />
          <TombolBesar varian={aktif ? "utama" : "kedua"} onClick={selesai}>{aktif ? "Lihat kabar dusun" : "Nanti saja, lihat kabar"}</TombolBesar>
        </>
      )}
      </div>
    </main>
  );
}
