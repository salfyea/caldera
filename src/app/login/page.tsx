"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Ikon } from "@/components/Ikon";
import { Kenti, Kepala } from "@/components/Merek";
import { TombolBesar } from "@/components/TombolBesar";
import LetterGlitch from "@/components/rb/LetterGlitch";
import StatusMark from "@/components/rb/StatusMark";
import { beritahu } from "@/lib/beritahu";

const BERANDA: Record<string, string> = { R1: "/admin", R2: "/bpbd", R3: "/desa", R6: "/relawan/dropping" };

const PILIHAN_DEMO = [
  { peran: "R2", ikon: "peta", teks: "Petugas BPBD", ket: "Peta Diam dan bantuan" },
  { peran: "R4", ikon: "toa", teks: "Kepala dusun", ket: "Terima dan umumkan kabar" },
  { peran: "R3", ikon: "rumah", teks: "Petugas desa", ket: "Dusun, kontak, catat bantuan" },
] as const;

/** Tombol masuk sekali klik; hanya tampil bila server menyalakan LOGIN_DEMO. */
function MasukDemo() {
  const r = useRouter();
  const [dusun, setDusun] = useState<string | null>(null);
  const [sedang, setSedang] = useState<string | null>(null);
  const [galat, setGalat] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/auth/demo").then((x) => x.json()).then((j) => j.aktif && setDusun(j.dusun)).catch(() => {});
  }, []);
  if (!dusun) return null;

  async function masuk(peran: string) {
    setSedang(peran);
    setGalat(null);
    try {
      const res = await fetch("/api/auth/demo", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ peran }) });
      const j = await res.json();
      if (!res.ok) throw new Error(j?.error?.pesan ?? "Gagal masuk");
      r.push(j.tujuan ?? BERANDA[peran] ?? "/");
    } catch (er) {
      setGalat(er instanceof Error ? er.message : "Gagal masuk");
      beritahu.galat("Belum bisa masuk", er);
      setSedang(null);
    }
  }

  return (
    <section className="kartu tumpuk" aria-labelledby="judul-demo">
      <h2 id="judul-demo">Coba demo</h2>
      <p className="kecil" style={{ margin: 0 }}>Pilih peran, langsung masuk tanpa sandi. Semua orang dan dusun di sini fiktif.</p>
      <div className="daftar">
        {PILIHAN_DEMO.map((p) => (
          <button key={p.peran} type="button" className="baris" disabled={sedang !== null} onClick={() => masuk(p.peran)}>
            <span className="ubin"><Ikon nama={p.ikon} ukuran={24} /></span>
            <span><b>{p.teks}</b><span className="kecil">{sedang === p.peran ? "Membuka dasbor" : p.ket}</span></span>
            {sedang === p.peran ? <StatusMark status="running" size={22} /> : <Ikon nama="lanjut" />}
          </button>
        ))}
        <a className="baris" href={`/w/${dusun}`}>
          <span className="ubin"><Ikon nama="orang" ukuran={24} /></span>
          <span><b>Warga</b><span className="kecil">Kabar Warga, tanpa akun</span></span>
          <Ikon nama="lanjut" />
        </a>
      </div>
      {galat && <p className="galat" role="alert">{galat}</p>}
    </section>
  );
}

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

  return (
    <div className="masuk-akar">
    <div className="masuk-latar" aria-hidden="true">
      <LetterGlitch lightMode characters="YASUDAH0123456789" glitchColors={["#c9a47e", "#8a6649"]} baseColor="#8a6649" baseOpacity={0.06} density={0.5} glitchAmount={0.12} speed={0.4} fontSize={14} centerFade={0.8} clickEffect="none" interactive={false} intro={false} />
    </div>
    <Kepala judul="Masuk CALDERA" kanan={<Kenti pose="senang" ukuran={84} />} />
    <main className="halaman">
      <p className="kecil" style={{ margin: 0 }}>Untuk BPBD dan petugas desa. Kepala dusun masuk lewat tautan. Warga <a href="/mulai">mulai di sini</a>.</p>
      <MasukDemo />
      <form onSubmit={masuk} className="kartu tumpuk">
        <label className="tumpuk">Email<input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} className="isian" /></label>
        <label className="tumpuk">Sandi<input type="password" autoComplete="current-password" required value={sandi} onChange={(e) => setSandi(e.target.value)} className="isian" /></label>
        {galat && <p className="galat" role="alert">{galat}</p>}
        <TombolBesar type="submit" disabled={sedang}>{sedang ? "Memeriksa…" : "Masuk"}</TombolBesar>
      </form>
    </main>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense>
      <Form />
    </Suspense>
  );
}
