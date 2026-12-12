"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { TombolBesar } from "@/components/TombolBesar";

const BERANDA: Record<string, string> = { R1: "/admin", R2: "/bpbd", R3: "/desa", R6: "/relawan/dropping" };

function Form() {
  const r = useRouter();
  const q = useSearchParams();
  const [email, setEmail] = useState("");
  const [sandi, setSandi] = useState("");
  const [galat, setGalat] = useState<string | null>(q.get("dilarang") ? "Akun ini tidak boleh membuka halaman itu." : null);
  const [sedang, setSedang] = useState(false);

  async function masuk(e: React.FormEvent) {
    e.preventDefault();
    setSedang(true);
    setGalat(null);
    try {
      const res = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, sandi }) });
      const j = await res.json();
      if (!res.ok) throw new Error(res.status === 429 ? "Terlalu sering mencoba. Tunggu semenit." : j?.error?.pesan ?? "Gagal masuk");
      const lanjut = q.get("lanjut");
      r.push(lanjut && lanjut.startsWith("/") && !lanjut.startsWith("//") ? lanjut : BERANDA[j.akun.peran] ?? "/");
    } catch (er) {
      setGalat(er instanceof Error ? er.message : "Gagal masuk");
    } finally {
      setSedang(false);
    }
  }

  const input = { minHeight: 56, fontSize: 18, padding: "0 12px", borderRadius: 8, border: "2px solid #111827", width: "100%" } as const;
  return (
    <main className="halaman">
      <h1>Masuk dasbor CALDERA</h1>
      <p className="kecil" style={{ margin: 0 }}>Untuk BPBD, admin desa, dan relawan. Kepala dusun dan warga masuk lewat tautan, bukan di sini.</p>
      <form onSubmit={masuk} className="kartu tumpuk">
        <label className="tumpuk">Email<input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} style={input} /></label>
        <label className="tumpuk">Sandi<input type="password" autoComplete="current-password" required value={sandi} onChange={(e) => setSandi(e.target.value)} style={input} /></label>
        {galat && <p className="galat" role="alert">{galat}</p>}
        <TombolBesar type="submit" disabled={sedang}>{sedang ? "Memeriksa…" : "Masuk"}</TombolBesar>
      </form>
    </main>
  );
}

export default function Page() {
  return (
    <Suspense>
      <Form />
    </Suspense>
  );
}
