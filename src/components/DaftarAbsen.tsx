"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Ikon } from "@/components/Ikon";
import { beritahu } from "@/lib/beritahu";
import { tokenPerangkat } from "@/lib/useWarga";

export type AkunWarga = { nama: string; nomor: string; dusunKode: string };

/** Daftar atau masuk warga untuk absen. `onAkun` memberi tahu halaman siapa yang sedang masuk. */
export function DaftarAbsen({ kodeDusun, akun, demo, onAkun }: { kodeDusun: string; akun: AkunWarga | null; demo: boolean; onAkun: (a: AkunWarga | null) => void }) {
  const [nama, setNama] = useState("");
  const [nomor, setNomor] = useState("");
  const [pin, setPin] = useState("");
  const [setuju, setSetuju] = useState(false);
  const [galat, setGalat] = useState("");
  const [sibuk, setSibuk] = useState(false);

  async function masuk(e: FormEvent) {
    e.preventDefault();
    setSibuk(true);
    setGalat("");
    const r = await fetch("/api/akun-warga", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Token-Perangkat": tokenPerangkat() },
      body: JSON.stringify({ kodeDusun, nama: nama || undefined, nomor, pin, setuju }),
    }).catch(() => null);
    const j = r ? await r.json().catch(() => null) : null;
    setSibuk(false);
    if (!r?.ok) return setGalat(j?.error?.pesan ?? "Belum bisa masuk. Periksa sinyal, lalu coba lagi.");
    setPin("");
    onAkun(j.akun);
    beritahu.sukses("Kamu sudah masuk", "Sekarang laporanmu tercatat di absen dusun.");
  }

  async function keluar(hapus: boolean) {
    if (hapus && !window.confirm("Hapus akun, nomor HP, dan catatan absenmu? Tidak bisa dibatalkan.")) return;
    const r = await fetch(`/api/akun-warga${hapus ? "?hapus=1" : ""}`, { method: "DELETE" }).catch(() => null);
    if (r?.ok) onAkun(null);
    else beritahu.galat("Belum berhasil", new Error("Periksa sinyal, lalu coba lagi."));
  }

  if (akun) {
    return (
      <section className="urut kartu tumpuk" data-b="kabar tolong" style={{ order: 3 }} aria-label="Akun absen">
        <div className="baris-ikon">
          <span className="ubin"><Ikon nama="orang" ukuran={24} /></span>
          <div><strong>{akun.nama}</strong><span className="kecil">{akun.nomor} · terdaftar di absen</span></div>
        </div>
        <div className="absen-akun">
          <button type="button" className="tautan" onClick={() => keluar(false)}>Keluar</button>
          <button type="button" className="tautan" onClick={() => keluar(true)}>Hapus akun saya</button>
        </div>
      </section>
    );
  }
  return (
    <section id="daftar-absen" data-b="kabar tolong" className="urut kartu" style={{ order: 3 }} aria-labelledby="judul-daftar">
      <form className="tumpuk" onSubmit={masuk}>
        <h2 id="judul-daftar" className="judul-kolom" style={{ margin: 0 }}>Daftar absen warga</h2>
        <span className="kecil">Supaya kepala dusun tahu siapa yang sudah aman di titik kumpul dan siapa yang perlu dicari.</span>
        <label>Nomor HP<input inputMode="tel" autoComplete="tel" required value={nomor} onChange={(e) => setNomor(e.target.value)} placeholder="0812 3456 7890" /></label>
        <label>PIN 6 angka<input type="password" inputMode="numeric" autoComplete="current-password" required pattern="\d{6}" maxLength={6} value={pin} onChange={(e) => setPin(e.target.value)} /></label>
        <label>Nama panggilan (untuk pendaftar baru)<input autoComplete="nickname" maxLength={40} value={nama} onChange={(e) => setNama(e.target.value)} /></label>
        <label className="absen-setuju">
          <input type="checkbox" checked={setuju} onChange={(e) => setSetuju(e.target.checked)} />
          <span>Saya setuju nama dan nomor HP saya disimpan untuk absen dan pencarian saat darurat. Dilihat kepala dusun dan BPBD.{demo ? " Ini situs demo: siapa pun bisa mencoba peran petugas, jadi pakai nama panggilan." : ""}</span>
        </label>
        {galat && <p className="galat" role="alert">{galat}</p>}
        <button type="submit" className="tombol utama" disabled={sibuk}>{sibuk ? "Memproses…" : "Masuk atau daftar"}</button>
      </form>
    </section>
  );
}

const KUNCI_AKUN = "caldera:akun-warga";

/** Akun yang sedang masuk di HP ini. undefined selama diperiksa. Tanpa sinyal, dipakai yang terakhir diketahui. */
export function useAkunWarga() {
  const [isi, setIsi] = useState<{ akun: AkunWarga | null | undefined; demo: boolean }>({ akun: undefined, demo: false });
  const simpan = (akun: AkunWarga | null) => (akun ? localStorage.setItem(KUNCI_AKUN, JSON.stringify(akun)) : localStorage.removeItem(KUNCI_AKUN));
  useEffect(() => {
    void fetch("/api/akun-warga", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((j) => { simpan(j.akun); setIsi({ akun: j.akun, demo: !!j.demo }); })
      .catch(() => {
        const lama = localStorage.getItem(KUNCI_AKUN);
        setIsi({ akun: lama ? (JSON.parse(lama) as AkunWarga) : null, demo: false });
      });
  }, []);
  return { ...isi, setAkun: (akun: AkunWarga | null) => { simpan(akun); setIsi((x) => ({ ...x, akun })); } };
}
