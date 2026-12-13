"use client";

import { useEffect, useState } from "react";
import { Ikon } from "@/components/Ikon";
import { tautanAplikasi } from "@/lib/cari";

/** Membuka CALDERA Cari di HP Android; di perangkat lain menjelaskan apa yang bisa dilakukan. */
export function TombolCari({ peran = "warga", kodeDusun }: { peran?: "warga" | "tim"; kodeDusun?: string | null }) {
  const [hp, setHp] = useState<{ jenis: "android" | "iphone" | "lain"; asal: string } | null>(null);
  useEffect(() => {
    const ua = navigator.userAgent;
    setHp({ jenis: /Android/i.test(ua) ? "android" : /iPhone|iPad|iPod/i.test(ua) ? "iphone" : "lain", asal: location.origin });
  }, []);
  if (!hp) return null;
  if (hp.jenis === "android") {
    return (
      <a className="tombol utama" href={tautanAplikasi(peran, hp.asal, kodeDusun)}>
        <Ikon nama="orang" ukuran={22} />{peran === "tim" ? "Buka aplikasi untuk tim" : "Buka aplikasi CALDERA"}
      </a>
    );
  }
  return (
    <p className="catatan">
      <Ikon nama="info" />
      <span>{hp.jenis === "iphone" ? "Aplikasi CALDERA belum ada untuk iPhone. Kalau belum sampai pos, telepon kepala dusun, tiup peluit, atau nyalakan senter." : "Tombol untuk membuka aplikasi muncul kalau halaman ini dibuka di HP Android."}</span>
    </p>
  );
}
