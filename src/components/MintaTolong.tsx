"use client";

import { useEffect, useState } from "react";
import { Ikon } from "@/components/Ikon";
import { aplikasi } from "@/lib/aplikasi";
import { JENIS_TOLONG, type JenisTolong } from "@/lib/bantuan";
import { jamWib } from "@/lib/waktu";
import type { Tujuan } from "./RuteEvakuasi";

type Keadaan = { darurat: { jenis: JenisTolong; waktu: string } | null; petugas: (Tujuan & { waktu: string })[] };

/** Status tolong sendiri dan petugas yang membagikan posisi. Hanya untuk warga yang sudah masuk. */
export function useBantuan(masuk: boolean) {
  const [isi, setIsi] = useState<Keadaan>({ darurat: null, petugas: [] });
  const [muat, setMuat] = useState(0);
  useEffect(() => {
    if (!masuk) return setIsi({ darurat: null, petugas: [] });
    const ambil = () => void fetch("/api/bantuan", { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)).then((j) => j && setIsi({ darurat: j.darurat, petugas: j.petugas.map((p: Tujuan & { waktu: string }) => ({ ...p, petugas: true })) })).catch(() => {});
    ambil();
    const id = setInterval(ambil, 30_000);
    return () => clearInterval(id);
  }, [masuk, muat]);
  return { ...isi, segarkan: () => setMuat((x) => x + 1) };
}

export function MintaTolong({ masuk, demo, darurat, segarkan }: { masuk: boolean; demo: boolean; darurat: Keadaan["darurat"]; segarkan: () => void }) {
  const [sibuk, setSibuk] = useState(false);
  const [pesan, setPesan] = useState("");

  function kirim(jenis: JenisTolong) {
    // Di APK: tawarkan sinyal Bluetooth lebih dulu, supaya tetap bisa dicari walau kiriman gagal.
    if (jenis !== "ANGKUT") aplikasi()?.terjebak();
    setPesan("Mencari posisi HP…");
    setSibuk(true);
    const gagal = (p: string) => { setSibuk(false); setPesan(p); };
    if (!navigator.geolocation) return gagal("HP ini tidak bisa membaca lokasi. Telepon 112.");
    navigator.geolocation.getCurrentPosition(
      async (p) => {
        const r = await fetch("/api/bantuan", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ jenis, lat: p.coords.latitude, lng: p.coords.longitude, akurasi: p.coords.accuracy }),
        }).catch(() => null);
        if (!r?.ok) return gagal("BELUM TERKIRIM. Telepon 112, atau nyalakan sinyal di aplikasi CALDERA supaya bisa ditemukan lewat Bluetooth.");
        setSibuk(false);
        setPesan("");
        segarkan();
      },
      () => gagal("Lokasi tidak bisa dibaca. Izinkan lokasi lalu coba lagi, atau telepon 112."),
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 10000 },
    );
  }

  async function selesai() {
    const r = await fetch("/api/bantuan", { method: "DELETE" }).catch(() => null);
    if (r?.ok) segarkan();
    else setPesan("Belum berhasil. Periksa sinyal, lalu coba lagi.");
  }

  return (
    <section id="minta-tolong" className="kartu tumpuk tolong" aria-labelledby="judul-tolong">
      <h2 id="judul-tolong" className="judul-kolom" style={{ margin: 0 }}>Minta tolong</h2>
      {!masuk ? (
        <span className="kecil">Daftar absen dulu supaya petugas tahu siapa yang minta tolong.</span>
      ) : darurat ? (
        <>
          <p className="kartu tolong-terkirim" role="status"><b>{JENIS_TOLONG[darurat.jenis]}</b> terkirim {jamWib(darurat.waktu)}. Petugas dusun dan BPBD melihatnya beserta posisimu.</p>
          <button type="button" className="tombol kedua" onClick={selesai}>Saya sudah ditolong</button>
        </>
      ) : (
        <>
          <span className="kecil">Posisi HP dikirim sekali saat tombol ditekan, untuk dicari petugas.{demo ? " Situs demo: posisi ditampilkan kira-kira (±100 m)." : ""}</span>
          <div className="tolong-tombol">
            {(Object.keys(JENIS_TOLONG) as JenisTolong[]).map((j) => (
              <button key={j} type="button" className="tombol kedua" disabled={sibuk} onClick={() => kirim(j)}>{JENIS_TOLONG[j]}</button>
            ))}
          </div>
        </>
      )}
      {pesan && <span className="galat" role="alert">{pesan}</span>}
      <button type="button" className="tombol kedua hanya-app" onClick={() => aplikasi()?.terjebak()}>Nyalakan sinyal Bluetooth</button>
      <a className="tombol utama" href="tel:112"><Ikon nama="lonceng" />Telepon darurat 112</a>
    </section>
  );
}
