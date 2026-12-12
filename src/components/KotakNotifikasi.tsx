"use client";
import { useEffect, useState } from "react";

type Item = { id: string; judul: string; teks: string; dibuatPada: string; dibacaPada: string | null };
function kunciByte(s: string) { const value = s.replace(/-/g, "+").replace(/_/g, "/"); const b = atob(value.padEnd(Math.ceil(value.length / 4) * 4, "=")); return Uint8Array.from(b, (c) => c.charCodeAt(0)); }
export function KotakNotifikasi({ endpoint, pushEndpoint, bacaSaja = false }: { endpoint: string; pushEndpoint: string; bacaSaja?: boolean }) {
  const [items, setItems] = useState<Item[]>([]);
  const [pesan, setPesan] = useState("");
  const muat = async () => { const r = await fetch(endpoint, { cache: "no-store" }); if (r.ok) setItems((await r.json()).daftar); };
  useEffect(() => { void muat(); const id = setInterval(() => void muat(), 30000); return () => clearInterval(id); }, [endpoint]);
  async function aktifkan() {
    try {
      if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) throw new Error("Perangkat ini belum mendukung push web.");
      const keyRes = await fetch("/api/push/key"); const { key } = await keyRes.json();
      if (!key) throw new Error("Kunci push belum diatur di server.");
      const izin = await Notification.requestPermission();
      if (izin !== "granted") throw new Error("Izin notifikasi belum diberikan.");
      const reg = await navigator.serviceWorker.register("/sw.js");
      const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: kunciByte(key) });
      const res = await fetch(pushEndpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(sub.toJSON()) });
      if (!res.ok) throw new Error("Langganan push gagal disimpan.");
      setPesan("Notifikasi HP aktif. Pastikan izin notifikasi aplikasi juga aktif di pengaturan HP.");
    } catch (e) { setPesan(e instanceof Error ? e.message : "Gagal mengaktifkan push."); }
  }
  async function baca(id: string) { await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) }); void muat(); }
  return <section className="kartu tumpuk" aria-label="Notifikasi">
    <h2 style={{ margin: 0 }}>Notifikasi</h2>
    <button className="tombol kedua" type="button" onClick={aktifkan}>Aktifkan push di HP ini</button>
    {pesan && <p role="status">{pesan}</p>}
    {!items.length && <p>Belum ada notifikasi.</p>}
    {items.map((n) => <article key={n.id} className="kartu tumpuk" style={{ borderLeft: n.dibacaPada ? undefined : "4px solid #b45309" }}>
      <strong>{n.judul}</strong><small>{new Date(n.dibuatPada).toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })} WIB</small>
      <p style={{ whiteSpace: "pre-wrap", margin: 0 }}>{n.teks}</p>
      {!bacaSaja && !n.dibacaPada && <button className="tombol kedua" type="button" onClick={() => baca(n.id)}>Tandai dibaca</button>}
    </article>)}
  </section>;
}
