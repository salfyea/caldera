import type { Metadata } from "next";
import Link from "next/link";
import { Ikon, type NamaIkon } from "@/components/Ikon";
import { Kenti, Merek, type Pose } from "@/components/Merek";
import { PenandaStatusTandaTerima } from "@/components/PenandaStatusTandaTerima";
import { Sapa } from "@/components/Sapa";

export const metadata: Metadata = { title: "Desain system | CALDERA" };

const WARNA: [token: string, nilai: string, guna: string][] = [
  ["--kopi", "#3d2b1f", "Merek, tombol utama, sidebar"],
  ["--tanah", "#8a6649", "Label dan aksen"],
  ["--pasir", "#eaddc8", "Latar lembut"],
  ["--kertas", "#f8f3ea", "Latar halaman"],
  ["--permukaan", "#fffdf9", "Kartu"],
  ["--arang", "#241c17", "Teks"],
];
const POSE: [Pose, string][] = [["melambai", "Menyapa"], ["toa", "Kabar baru"], ["tanda-terima", "Sudah terima"], ["senang", "Beres"], ["menunggu", "Memuat, menunggu"], ["waspada", "Perlu tindakan"], ["bantuan", "Bantuan"], ["santai", "Profil, jeda"], ["tidur", "Belum ada kabar"], ["maaf", "Galat"]];
const IKON: NamaIkon[] = ["toa", "peta", "jalan", "pin", "kotak", "rumah", "lonceng", "centang", "centang2", "info", "jam", "seru"];
const kisi = (min: number) => ({ display: "grid", gap: 10, gridTemplateColumns: `repeat(auto-fill, minmax(${min}px, 1fr))` }) as const;

/** Contoh hidup desain system "Tanda Sampai". Aturan lengkap: docs/DESAIN.md. */
export default function Page() {
  return (
    <main className="halaman" style={{ maxWidth: 820, gap: 28, paddingTop: 28, paddingBottom: 48 }}>
      <header className="tumpuk">
        <Link href="/" style={{ textDecoration: "none" }}><Merek /></Link>
        <h1 style={{ fontSize: 34 }}>Tanda Sampai</h1>
        <p style={{ margin: 0 }}>Desain system CALDERA. Satu pertanyaan memandu semuanya: apakah kabarnya sudah sampai?</p>
        <span className="titik12" aria-hidden="true">{Array.from({ length: 12 }, (_, i) => <i key={i} />)}</span>
      </header>

      <section className="tumpuk">
        <h2>Warna merek</h2>
        <div style={kisi(150)}>
          {WARNA.map(([t, n, g]) => (
            <div key={t} className="kartu tumpuk" style={{ padding: 10, gap: 6 }}>
              <span style={{ height: 54, borderRadius: 10, background: n, border: "1px solid var(--garis)" }} />
              <b className="kode">{t}</b><span className="kecil">{g}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="tumpuk">
        <h2>Warna status</h2>
        <p className="kecil" style={{ margin: 0 }}>Warna dingin hanya untuk status tanda terima, selalu dengan ikon dan label. Tidak pernah untuk status gunung.</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
          {(["BELUM_DIKIRIM", "DITERIMA", "DIUMUMKAN", "DIAM"] as const).map((s) => <PenandaStatusTandaTerima key={s} status={s} />)}
        </div>
      </section>

      <section className="kartu tumpuk">
        <h2>Huruf</h2>
        <p style={{ margin: 0, fontSize: 30, fontWeight: 800, letterSpacing: "-.02em" }}>Judul 800, rapat</p>
        <p style={{ margin: 0 }}>Isi 15–16 px, Plus Jakarta Sans. Kalimat pendek, kata sehari-hari.</p>
        <p className="kode" style={{ margin: 0 }}>JetBrains Mono untuk jam, kode, dan angka · 06:00 · KQ7M</p>
      </section>

      <section className="tumpuk">
        <h2>Tombol</h2>
        <span className="tombol utama" aria-hidden="true">Tombol utama: satu per layar</span>
        <span className="tombol kedua" aria-hidden="true">Tombol kedua</span>
        <span className="tombol" aria-disabled="true">Belum bisa ditekan</span>
      </section>

      <section className="tumpuk">
        <h2>Kenti</h2>
        <div style={kisi(120)}>
          {POSE.map(([p, g]) => (
            <figure key={p} className="kartu tumpuk tengah" style={{ margin: 0, padding: 10, gap: 4 }}>
              <Kenti pose={p} ukuran={84} alt="" /><b style={{ fontSize: 13 }}>{p}</b><figcaption className="kecil">{g}</figcaption>
            </figure>
          ))}
        </div>
        <Sapa pose="melambai">Begini Kenti menyapa: satu kalimat, tanpa menilai status gunung.</Sapa>
      </section>

      <section className="tumpuk">
        <h2>Ikon</h2>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {IKON.map((i) => <span key={i} className="ubin" title={i}><Ikon nama={i} ukuran={22} /></span>)}
        </div>
      </section>
    </main>
  );
}
