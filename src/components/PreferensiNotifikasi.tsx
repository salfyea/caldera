"use client";
import { useEffect, useState } from "react";
export function PreferensiNotifikasi({ endpoint }: { endpoint: string }) {
  const [email, setEmail] = useState(""); const [wa, setWa] = useState(false); const [pesan, setPesan] = useState("");
  useEffect(() => { fetch(endpoint).then((r) => r.json()).then((v) => { setEmail(v.email || ""); setWa(!!v.waOptIn); }).catch(() => setPesan("Preferensi belum dapat dimuat.")); }, [endpoint]);
  async function simpan() { const r = await fetch(endpoint, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, waOptIn: wa }) }); setPesan(r.ok ? "Preferensi tersimpan." : "Gagal menyimpan preferensi."); }
  return <section className="kartu tumpuk"><h2 style={{ margin: 0 }}>Pilihan kanal</h2><label>Email opsional<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nama@email.com" /></label><label><input type="checkbox" checked={wa} onChange={(e) => setWa(e.target.checked)} /> Saya setuju menerima kabar lewat WhatsApp</label><p className="kecil">SMS ke nomor terdaftar tetap menjadi jalur dasar. WhatsApp otomatis perlu gateway yang aktif.</p><button className="tombol utama" type="button" onClick={simpan}>Simpan pilihan</button>{pesan && <p role="status">{pesan}</p>}</section>;
}
