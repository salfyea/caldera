"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Aplikasi terpasang: langsung ke dusun yang terakhir dibuka. `?pilih=1` untuk ganti dusun. */
export function LanjutDusun() {
  const r = useRouter();
  useEffect(() => {
    const kode = localStorage.getItem("caldera:dusun");
    if (kode && window.matchMedia("(display-mode: standalone)").matches && !location.search.includes("pilih=1")) r.replace(`/w/${encodeURIComponent(kode)}`);
  }, [r]);
  return null;
}
