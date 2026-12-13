"use client";

import { useState } from "react";
import { Ikon } from "@/components/Ikon";
import { jamWib } from "@/lib/waktu";

/** Petugas memilih sendiri kapan posisinya terlihat warga; hilang otomatis setelah 30 menit. */
export function BagikanPosisi({ url }: { url: string }) {
  const [waktu, setWaktu] = useState<string | null>(null);
  const [pesan, setPesan] = useState("");

  function bagikan() {
    setPesan("Mencari posisi HP…");
    navigator.geolocation?.getCurrentPosition(
      async (p) => {
        const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lat: p.coords.latitude, lng: p.coords.longitude }) }).catch(() => null);
        setPesan(r?.ok ? "" : "Belum terkirim. Periksa sinyal.");
        if (r?.ok) setWaktu(new Date().toISOString());
      },
      () => setPesan("Lokasi tidak bisa dibaca. Izinkan lokasi lalu coba lagi."),
      { enableHighAccuracy: true, timeout: 20000 },
    );
  }

  async function sembunyikan() {
    const r = await fetch(url, { method: "DELETE" }).catch(() => null);
    if (r?.ok) setWaktu(null);
    else setPesan("Belum berhasil. Coba lagi.");
  }

  return (
    <section className="kartu tumpuk" aria-label="Bagikan posisi petugas">
      <strong>Biar warga tahu petugas terdekat</strong>
      <span className="kecil">{waktu ? `Posisimu terlihat warga terdaftar sejak ${jamWib(waktu)}, selama 30 menit.` : "Posisimu hanya terlihat bila kamu membagikannya, selama 30 menit."}</span>
      <button type="button" className="tombol kedua" onClick={bagikan}><Ikon nama="pin" />{waktu ? "Perbarui posisi saya" : "Bagikan posisi saya"}</button>
      {waktu && <button type="button" className="tautan" onClick={sembunyikan}>Sembunyikan</button>}
      {pesan && <span className="kecil" role="status">{pesan}</span>}
    </section>
  );
}
