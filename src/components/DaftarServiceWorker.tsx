"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export function DaftarServiceWorker() {
  const jalur = usePathname();

  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js?v=11").catch(() => {});
    if (!/^\/((k|w)\/[^/]+|siaga|cari)$/.test(jalur)) return;
    // Kunjungan pertama belum dilayani service worker, jadi halaman dan asetnya diminta disimpan di sini.
    const id = setTimeout(async () => {
      const reg = await navigator.serviceWorker.ready;
      const aset = performance.getEntriesByType("resource").map((r) => r.name);
      reg.active?.postMessage({ jenis: "SIMPAN", url: [location.href, "/manifest.webmanifest?v=kenti", ...(jalur.startsWith("/w/") ? ["/cari", "/rute/jalan.json"] : []), ...aset] });
    }, 1500);
    return () => clearTimeout(id);
  }, [jalur]);

  return null;
}
