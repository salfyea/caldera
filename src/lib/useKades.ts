"use client";

import { useCallback, useEffect, useState } from "react";
import { ambil, GalatApi, PAKAI_MOCK } from "./api";
import { IsianManualReq, KadesRes, TandaRes } from "./schema";
import { z } from "zod";

const OkRes = z.object({ ok: z.boolean() });
export type Kades = z.infer<typeof KadesRes>;
export type StatusMuat = "memuat" | "siap" | "tidak-berlaku" | "luring" | "galat";

const kunciCache = (t: string) => `caldera:kades:${t}`;

export function useKades(token: string) {
  const [data, setData] = useState<Kades | null>(null);
  const [status, setStatus] = useState<StatusMuat>("memuat");
  const [disimpanPukul, setDisimpanPukul] = useState<string | null>(null);

  const muat = useCallback(async () => {
    try {
      const d = await ambil(
        `/api/kades/${encodeURIComponent(token)}`,
        KadesRes,
        async () => {
          if (token === "salah") throw new GalatApi(403, "DILARANG", "Tautan tidak berlaku");
          return (await import("@/mocks/kades.json")).default;
        },
      );
      setData(d);
      setStatus("siap");
      setDisimpanPukul(null);
      try {
        localStorage.setItem(kunciCache(token), JSON.stringify({ d, waktu: new Date().toISOString() }));
      } catch {}
    } catch (e) {
      if (e instanceof GalatApi && (e.status === 403 || e.status === 404)) {
        setStatus("tidak-berlaku");
        return;
      }
      // Luring atau server mati: pakai kabar terakhir yang tersimpan
      try {
        const simpan = JSON.parse(localStorage.getItem(kunciCache(token)) ?? "null");
        if (simpan) {
          setData(KadesRes.parse(simpan.d));
          setDisimpanPukul(simpan.waktu);
          setStatus("luring");
          return;
        }
      } catch {}
      setStatus("galat");
    }
  }, [token]);

  useEffect(() => {
    muat();
  }, [muat]);

  const kirimTanda = useCallback(
    async (jenis: "DITERIMA" | "DIUMUMKAN") => {
      if (!data?.kejadianAktif) return;
      const k = data.kejadianAktif;
      const hasil = await ambil(
        `/api/kades/${encodeURIComponent(token)}/tanda`,
        TandaRes,
        async () => ({ ok: true, tandaSaya: jenis }),
        { method: "POST", body: JSON.stringify({ kejadianId: k.id, jenis }) },
      );
      setData({ ...data, kejadianAktif: { ...k, tandaSaya: hasil.tandaSaya } });
    },
    [data, token],
  );

  const simpanIsian = useCallback(
    async (jumlahRumah: number) => {
      if (!data?.kejadianAktif) return;
      const req = IsianManualReq.parse({ kejadianId: data.kejadianAktif.id, jumlahRumah });
      if (req.jumlahRumah > data.dusun.jumlahRumah) throw new Error("Jumlah melebihi jumlah rumah dusun.");
      await ambil(
        `/api/kades/${encodeURIComponent(token)}/isian-manual`,
        OkRes,
        async () => ({ ok: true }),
        { method: "POST", body: JSON.stringify(req) },
      );
      const waktu = new Date().toISOString();
      setData({ ...data, isianManual: { jumlahRumah, waktu } });
      return waktu;
    },
    [data, token],
  );

  return { data, status, disimpanPukul, kirimTanda, simpanIsian, ulang: muat, pakaiMock: PAKAI_MOCK };
}
