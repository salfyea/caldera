"use client";

import { useCallback, useEffect, useState } from "react";

const DIAM_MS = 15 * 60_000;

/**
 * Ulangi hanya selama halaman terlihat dan baru dipakai. Tanpa ini, satu tab dasbor yang ditinggal
 * menghabiskan jatah operasi database.
 */
function ulangiSelamaDipakai(muat: () => void, detik: number) {
  let sentuh = Date.now();
  const terlihat = () => document.visibilityState === "visible";
  const disentuh = () => {
    const lamaDitinggal = Date.now() - sentuh > DIAM_MS;
    sentuh = Date.now();
    if (lamaDitinggal) muat();
  };
  const tampil = () => { if (terlihat()) { sentuh = Date.now(); muat(); } };
  const t = setInterval(() => { if (terlihat() && Date.now() - sentuh < DIAM_MS) muat(); }, detik * 1000);
  const tanda = ["pointerdown", "keydown", "pointermove", "touchstart", "scroll"] as const;
  for (const x of tanda) window.addEventListener(x, disentuh, { passive: true });
  document.addEventListener("visibilitychange", tampil);
  return () => {
    clearInterval(t);
    for (const x of tanda) window.removeEventListener(x, disentuh);
    document.removeEventListener("visibilitychange", tampil);
  };
}

/** Ambil JSON dari API dengan cookie sesi; ulangi tiap `detik` bila diberikan. */
export function useData<T>(jalur: string | null, detik?: number) {
  const [data, setData] = useState<T | null>(null);
  const [galat, setGalat] = useState<{ status: number; pesan: string } | null>(null);
  const muat = useCallback(async () => {
    if (!jalur) return;
    try {
      const r = await fetch(jalur, { credentials: "same-origin" });
      const j = await r.json().catch(() => null);
      if (!r.ok) return setGalat({ status: r.status, pesan: j?.error?.pesan ?? "Gagal memuat" });
      setData(j as T);
      setGalat(null);
    } catch {
      setGalat({ status: 0, pesan: "Tidak ada sambungan" });
    }
  }, [jalur]);
  useEffect(() => {
    void muat();
    if (!detik) return;
    return ulangiSelamaDipakai(() => void muat(), detik);
  }, [muat, detik]);
  return { data, galat, muat };
}

export async function kirim<T = unknown>(jalur: string, body?: unknown, metode = "POST"): Promise<T> {
  const r = await fetch(jalur, { method: metode, credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) });
  const j = await r.json().catch(() => null);
  if (!r.ok) throw new Error(j?.error?.pesan ?? "Gagal");
  return j as T;
}
