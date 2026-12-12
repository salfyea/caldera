"use client";

import { useCallback, useEffect, useState } from "react";
import { KotakTeksResmi } from "@/components/KotakTeksResmi";
import { TombolBesar } from "@/components/TombolBesar";
import { jamWib } from "@/lib/waktu";

type Item = {
  id: string;
  judul: string;
  teks: string;
  dibuatPada: string;
  dibacaPada: string | null;
};

type Props = {
  endpoint: string;
  pushEndpoint: string;
  bacaSaja?: boolean;
};

function kunciByte(s: string) {
  const value = s.replace(/-/g, "+").replace(/_/g, "/");
  const decoded = atob(value.padEnd(Math.ceil(value.length / 4) * 4, "="));
  return Uint8Array.from(decoded, (c) => c.charCodeAt(0));
}

export function KotakNotifikasi({ endpoint, pushEndpoint, bacaSaja = false }: Props) {
  const [items, setItems] = useState<Item[]>([]);
  const [pesan, setPesan] = useState("");
  const [galat, setGalat] = useState("");
  const [memuat, setMemuat] = useState(true);

  const muat = useCallback(async () => {
    try {
      const res = await fetch(endpoint, { cache: "no-store" });
      if (!res.ok) throw new Error("Kabar belum bisa dimuat. Periksa sinyal, lalu coba lagi.");
      const data = await res.json();
      setItems(data.daftar);
      setGalat("");
    } catch (e) {
      setGalat(e instanceof Error ? e.message : "Kabar belum bisa dimuat.");
    } finally {
      setMemuat(false);
    }
  }, [endpoint]);

  useEffect(() => {
    void muat();
    const id = setInterval(() => void muat(), 30_000);
    return () => clearInterval(id);
  }, [muat]);

  async function aktifkan() {
    try {
      if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
        throw new Error("HP ini belum mendukung push web.");
      }
      const keyRes = await fetch("/api/push/key");
      const { key } = await keyRes.json();
      if (!key) throw new Error("Push belum diatur di server.");
      if (await Notification.requestPermission() !== "granted") {
        throw new Error("Izin notifikasi belum diberikan.");
      }
      const reg = await navigator.serviceWorker.register("/sw.js");
      const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: kunciByte(key) });
      const res = await fetch(pushEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(sub.toJSON()),
      });
      if (!res.ok) throw new Error("Langganan push gagal disimpan.");
      setPesan("Notifikasi HP aktif. Periksa juga izin notifikasi di pengaturan HP.");
    } catch (e) {
      setPesan(e instanceof Error ? e.message : "Gagal mengaktifkan notifikasi HP.");
    }
  }

  async function tandaiDibaca(id: string) {
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      if (!res.ok) throw new Error("Belum tersimpan. Periksa sinyal, lalu tekan lagi.");
      await muat();
    } catch (e) {
      setGalat(e instanceof Error ? e.message : "Belum tersimpan.");
    }
  }

  return (
    <section className="tumpuk" aria-label="Notifikasi">
      <div className="kartu tumpuk">
        <h2 style={{ margin: 0, fontSize: 20 }}>Kabar di HP ini</h2>
        <p className="kecil" style={{ margin: 0 }}>Izinkan notifikasi agar kabar baru dapat muncul tanpa membuka halaman ini.</p>
        <TombolBesar varian="kedua" onClick={aktifkan}>Aktifkan notifikasi HP</TombolBesar>
        {pesan && <p className="kartu" role="status" style={{ margin: 0 }}>{pesan}</p>}
      </div>

      {galat && <p className="galat" role="alert">{galat}</p>}
      {memuat && <p className="kartu" role="status">Memuat kabar…</p>}
      {!memuat && !galat && items.length === 0 && <p className="kartu">Belum ada kabar baru.</p>}

      {items.map((n) => (
        <article key={n.id} className="kartu tumpuk">
          <div>
            <strong>{n.judul}</strong>
            <div className="kecil">{jamWib(n.dibuatPada)}{n.dibacaPada ? " · Sudah dibaca" : " · Baru"}</div>
          </div>
          <KotakTeksResmi teks={n.teks} />
          {!bacaSaja && !n.dibacaPada && (
            <TombolBesar varian="kedua" onClick={() => void tandaiDibaca(n.id)}>Tandai dibaca</TombolBesar>
          )}
        </article>
      ))}
    </section>
  );
}
