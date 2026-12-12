"use client";

import { useEffect, useState } from "react";
import { TombolBesar } from "@/components/TombolBesar";

export function PreferensiNotifikasi({ endpoint }: { endpoint: string }) {
  const [email, setEmail] = useState("");
  const [wa, setWa] = useState(false);
  const [pesan, setPesan] = useState("");

  useEffect(() => {
    fetch(endpoint)
      .then((res) => { if (!res.ok) throw new Error(); return res.json(); })
      .then((data) => { setEmail(data.email || ""); setWa(!!data.waOptIn); })
      .catch(() => setPesan("Pilihan kanal belum bisa dimuat."));
  }, [endpoint]);

  async function simpan() {
    try {
      const res = await fetch(endpoint, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, waOptIn: wa }),
      });
      if (!res.ok) throw new Error();
      setPesan("Pilihan kanal tersimpan.");
    } catch {
      setPesan("Belum tersimpan. Periksa email dan sinyal, lalu coba lagi.");
    }
  }

  return (
    <section className="kartu tumpuk">
      <h2 style={{ margin: 0, fontSize: 20 }}>Pilihan kanal</h2>
      <label className="tumpuk">
        Email opsional
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nama@email.com" style={{ minHeight: 56, fontSize: 18, padding: "0 12px", borderRadius: 8, border: "2px solid var(--c-tinta)", width: "100%" }} />
      </label>
      <label style={{ display: "flex", alignItems: "center", gap: 12, minHeight: 48 }}>
        <input type="checkbox" checked={wa} onChange={(e) => setWa(e.target.checked)} style={{ width: 24, height: 24 }} />
        Saya setuju menerima kabar lewat WhatsApp
      </label>
      <p className="kecil" style={{ margin: 0 }}>SMS ke nomor terdaftar tetap menjadi jalur dasar. WhatsApp otomatis memerlukan gateway aktif.</p>
      <TombolBesar onClick={() => void simpan()}>Simpan pilihan</TombolBesar>
      {pesan && <p className="kartu" role="status" style={{ margin: 0 }}>{pesan}</p>}
    </section>
  );
}
