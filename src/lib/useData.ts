"use client";

import { useCallback, useEffect, useState } from "react";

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
    const t = setInterval(() => void muat(), detik * 1000);
    return () => clearInterval(t);
  }, [muat, detik]);
  return { data, galat, muat };
}

export async function kirim<T = unknown>(jalur: string, body?: unknown, metode = "POST"): Promise<T> {
  const r = await fetch(jalur, { method: metode, credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) });
  const j = await r.json().catch(() => null);
  if (!r.ok) throw new Error(j?.error?.pesan ?? "Gagal");
  return j as T;
}
