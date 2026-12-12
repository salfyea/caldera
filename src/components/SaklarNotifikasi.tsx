"use client";

import { useEffect, useState } from "react";
import BellToggle from "@/components/rb/BellToggle";
import { beritahu } from "@/lib/beritahu";
import { aktifkanPush } from "@/lib/pushKlien";

/**
 * Bell Toggle (React Bits) untuk notifikasi HP. Menyala hanya bila izin dan langganan benar-benar berhasil.
 * Mematikan dilakukan di pengaturan HP, karena server belum punya jalur berhenti berlangganan.
 */
export function SaklarNotifikasi({ pushEndpoint, saatAktif }: { pushEndpoint: string; saatAktif?: () => void }) {
  const [nyala, setNyala] = useState(false);
  const [sedang, setSedang] = useState(false);
  useEffect(() => {
    if (typeof Notification !== "undefined" && Notification.permission === "granted") setNyala(true);
  }, []);

  async function ubah(mau: boolean) {
    if (!mau) {
      beritahu.info("Notifikasi masih menyala", "Matikan lewat pengaturan notifikasi di HP.");
      return;
    }
    setSedang(true);
    try {
      await aktifkanPush(pushEndpoint);
      setNyala(true);
      beritahu.sukses("Notifikasi HP menyala", "HP akan berbunyi saat ada kabar baru.");
      saatAktif?.();
    } catch (e) {
      setNyala(false);
      beritahu.galat("Notifikasi belum menyala", e, "Periksa izin notifikasi di pengaturan HP.");
    } finally {
      setSedang(false);
    }
  }

  return (
    <BellToggle
      pressed={nyala}
      onChange={(p) => void ubah(p)}
      disabled={sedang}
      offLabel={sedang ? "Menyalakan" : "Nyalakan notifikasi"}
      onLabel="Notifikasi menyala"
      label="Notifikasi HP"
      size="lg"
      radius={999}
      background="#3d2b1f"
      color="#fbf1e1"
      onBackground="#fbf1e1"
      onColor="#3d2b1f"
    />
  );
}
