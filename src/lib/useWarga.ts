"use client";

import { useCallback, useEffect, useState } from "react";
import { z } from "zod";
import { ambil, GalatApi } from "./api";
import { BacaReq, WargaRes } from "./schema";

export type Warga = z.infer<typeof WargaRes>;
export type StatusWarga = "memuat" | "siap" | "luring" | "tidak-ada" | "galat";
export type JenisBaca = "BACA" | "DI_TITIK_KUMPUL";

const OkRes = z.object({ ok: z.boolean() });
const kunciCache = (k: string) => `caldera:warga:${k}`;

/** UUID acak perangkat; tidak berisi data pribadi. */
export function tokenPerangkat(): string {
  let t = localStorage.getItem("caldera:perangkat");
  if (!t) {
    t = crypto.randomUUID();
    localStorage.setItem("caldera:perangkat", t);
  }
  return t;
}

const kunciBaca = (kej: string, jenis: JenisBaca) => `caldera:baca:${kej}:${jenis}`;

export function useWarga(kodeDusun: string) {
  const [data, setData] = useState<Warga | null>(null);
  const [status, setStatus] = useState<StatusWarga>("memuat");
  const [disimpan, setDisimpan] = useState<string | null>(null);
  const [sudah, setSudah] = useState<Record<JenisBaca, boolean>>({ BACA: false, DI_TITIK_KUMPUL: false });

  const [versi, setVersi] = useState(0);

  // Muat ulang saat ada kabar lewat notifikasi, saat aplikasi dibuka lagi, dan tiap 30 detik selama terlihat.
  useEffect(() => {
    const muatLagi = () => {
      if (document.visibilityState === "visible") setVersi((v) => v + 1);
    };
    const dariPekerja = (e: MessageEvent) => {
      if (e.data?.jenis === "KABAR_BARU") setVersi((v) => v + 1);
    };
    const id = setInterval(muatLagi, 30_000);
    document.addEventListener("visibilitychange", muatLagi);
    navigator.serviceWorker?.addEventListener("message", dariPekerja);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", muatLagi);
      navigator.serviceWorker?.removeEventListener("message", dariPekerja);
    };
  }, []);

  const catatLokal = useCallback((w: Warga) => {
    if (!w.kabar) return;
    const kej = w.kabar.kejadianId;
    setSudah({
      BACA: localStorage.getItem(kunciBaca(kej, "BACA")) === "1",
      DI_TITIK_KUMPUL: localStorage.getItem(kunciBaca(kej, "DI_TITIK_KUMPUL")) === "1",
    });
  }, []);

  useEffect(() => {
    let batal = false;
    (async () => {
      try {
        const w = await ambil(`/api/warga/${encodeURIComponent(kodeDusun)}`, WargaRes, async () => {
          if (kodeDusun === "TIDAKADA") throw new GalatApi(404, "TIDAK_ADA", "Dusun tidak ada");
          return (await import("@/mocks/warga.json")).default;
        });
        if (batal) return;
        setData(w);
        setStatus("siap");
        setDisimpan(null);
        catatLokal(w);
        try {
          localStorage.setItem(kunciCache(kodeDusun), JSON.stringify({ w, waktu: new Date().toISOString() }));
        } catch {}
      } catch (e) {
        if (batal) return;
        if (e instanceof GalatApi && e.status === 404) return setStatus("tidak-ada");
        try {
          const s = JSON.parse(localStorage.getItem(kunciCache(kodeDusun)) ?? "null");
          if (s) {
            const w = WargaRes.parse(s.w);
            setData(w);
            setDisimpan(s.waktu);
            setStatus("luring");
            catatLokal(w);
            return;
          }
        } catch {}
        setStatus("galat");
      }
    })();
    return () => {
      batal = true;
    };
  }, [kodeDusun, catatLokal, versi]);

  const catat = useCallback(
    async (jenis: JenisBaca) => {
      if (!data?.kabar) return;
      const kej = data.kabar.kejadianId;
      if (localStorage.getItem(kunciBaca(kej, jenis)) === "1") return; // sekali per perangkat
      const req = BacaReq.parse({ kejadianId: kej, jenis });
      await ambil(
        `/api/warga/${encodeURIComponent(kodeDusun)}/baca`,
        OkRes,
        async () => ({ ok: true }),
        { method: "POST", headers: { "X-Token-Perangkat": tokenPerangkat() }, body: JSON.stringify(req) },
      );
      localStorage.setItem(kunciBaca(kej, jenis), "1");
      setSudah((s) => ({ ...s, [jenis]: true }));
    },
    [data, kodeDusun],
  );

  return { data, status, disimpan, sudah, catat };
}
