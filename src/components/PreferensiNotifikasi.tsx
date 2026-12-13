"use client";

import { useEffect, useState } from "react";
import { TombolBesar } from "@/components/TombolBesar";
import { beritahu } from "@/lib/beritahu";

export function PreferensiNotifikasi({ endpoint }: { endpoint: string }) {
  const [email, setEmail] = useState("");
  const [wa, setWa] = useState(false);

  useEffect(() => {
    fetch(endpoint)
      .then((res) => { if (!res.ok) throw new Error(); return res.json(); })
      .then((data) => { setEmail(data.email || ""); setWa(!!data.waOptIn); })
      .catch(() => beritahu.galat("Pilihan kanal belum bisa dimuat"));
  }, [endpoint]);

  async function simpan() {
    try {
      const res = await fetch(endpoint, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, waOptIn: wa }),
      });
      if (!res.ok) throw new Error();
      beritahu.sukses("Pilihan kanal tersimpan");
    } catch {
      beritahu.galat("Belum tersimpan", undefined, "Periksa email dan sinyal, lalu coba lagi.");
    }
  }

  return (
    <section className="kartu tumpuk">
      <h2 style={{ margin: 0, fontSize: 20 }}>Pilihan kanal</h2>
      <label className="tumpuk">
        Email opsional
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nama@email.com" className="isian" />
      </label>
      <label style={{ display: "flex", alignItems: "center", gap: 12, minHeight: 48 }}>
        <input type="checkbox" checked={wa} onChange={(e) => setWa(e.target.checked)} style={{ width: 24, height: 24 }} />
        Saya setuju menerima kabar lewat WhatsApp
      </label>
      <p className="kecil" style={{ margin: 0 }}>Notifikasi aplikasi adalah jalur utama. SMS dan WhatsApp otomatis belum aktif.</p>
      <TombolBesar onClick={() => void simpan()}>Simpan pilihan</TombolBesar>
    </section>
  );
}
