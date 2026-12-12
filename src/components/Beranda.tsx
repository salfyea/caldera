"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Dunia3D } from "@/components/Dunia3D";
import { Ikon } from "@/components/Ikon";
import { Kenti, Merek, type Pose } from "@/components/Merek";
import { TAMPIL_STATUS } from "@/components/PenandaStatusTandaTerima";
import { Sapa } from "@/components/Sapa";
import type { StatusTandaT } from "@/lib/schema";

const DUSUN = ["Kenanga", "Cempaka", "Anggrek", "Melati", "Teratai", "Flamboyan", "Seruni", "Tanjung", "Kamboja", "Soka", "Wijaya Kusuma", "Dahlia"];
const KODE: Record<string, StatusTandaT> = { b: "BELUM_DIKIRIM", t: "DITERIMA", u: "DIUMUMKAN", d: "DIAM" };

function Papan({ status, sorot = [], kamu }: { status: StatusTandaT[]; sorot?: number[]; kamu?: number }) {
  return (
    <ul className="b-papan">
      {DUSUN.map((n, i) => {
        const t = TAMPIL_STATUS[status[i]];
        return (
          <li key={n} style={{ background: t.gradasi, color: t.warna }} className={sorot.includes(i) || kamu === i ? "b-sorot" : undefined}>
            <b aria-hidden="true">{t.ikon}</b>
            <span>{n}{kamu === i ? " (kamu)" : ""}</span>
            <span className="b-sr">: {t.label}</span>
          </li>
        );
      })}
    </ul>
  );
}

type Babak = { menit: string; judul: string; teks: string; pose: Pose; status: string; kamera: number; kirim?: boolean; sorot?: number[] };

const BABAK: Babak[] = [
  { menit: "0", judul: "Kabar resmi masuk", teks: "Teks dari PVMBG diteruskan utuh ke kepala dusun dan warga. Tidak diringkas, tidak ditambah, tidak diterjemahkan.", pose: "toa", status: "bbbbbbbbbbbb", kamera: 2, kirim: true },
  { menit: "1", judul: "Kepala dusun menekan “Saya sudah terima”", teks: "Satu tombol besar di HP. Di layar BPBD, dusunnya langsung berubah jadi biru muda.", pose: "tanda-terima", status: "tttbtbttbbbb", kamera: 3, kirim: true },
  { menit: "2", judul: "Diumumkan, lalu warga membaca", teks: "Selesai mengumumkan, kepala dusun menekan tombol kedua. Warga yang menyalakan notifikasi bisa membuka layar penuh berisi teks resmi.", pose: "melambai", status: "uuutubuuttbb", kamera: 4 },
  { menit: "3", judul: "Belum menjawab? Cadangan dihubungi", teks: "Tidak perlu ada yang mengingat-ingat. Dusun yang belum menjawab otomatis dialihkan ke kontak cadangan.", pose: "menunggu", status: "uuuuuuuuutbb", kamera: 5, sorot: [10, 11] },
  { menit: "6", judul: "Masih diam? Petugas yang datang", teks: "Dusunnya berubah ungu. BPBD menelepon atau mendatangi. Menit 3 dan 6 adalah angka untuk demo.", pose: "waspada", status: "uuuuuuuuuuud", kamera: 6, sorot: [11] },
  { menit: "∞", judul: "Sesudahnya, bantuan ikut dilacak", teks: "Petugas mencatat bantuan yang diturunkan. Warga melihat titik ambil dan jadwalnya di halaman dusun.", pose: "bantuan", status: "uuuuuuuuuuuu", kamera: 7 },
];

// Panel 0 = pembuka, 1 = masalah, 2 dan seterusnya = BABAK.
const PEMBUKA: Babak[] = [
  { menit: "0", judul: "", teks: "", pose: "toa", status: "bbbbbbbbbbbb", kamera: 0, kirim: true },
  { menit: "0", judul: "", teks: "", pose: "menunggu", status: "bbbbbbbbbbbb", kamera: 1 },
];

function Cerita() {
  const [panel, setPanel] = useState(0);
  const kotak = useRef<HTMLElement>(null);
  useEffect(() => {
    const amati = new IntersectionObserver(
      (masuk) => masuk.forEach((e) => e.isIntersecting && setPanel(Number((e.target as HTMLElement).dataset.i))),
      { rootMargin: "-50% 0px -49% 0px" },
    );
    kotak.current?.querySelectorAll("[data-i]").forEach((el) => amati.observe(el));
    return () => amati.disconnect();
  }, []);
  const b = panel < 2 ? PEMBUKA[panel] : BABAK[panel - 2];
  const status = [...b.status].map((c) => KODE[c]);
  const menjawab = status.filter((s) => s === "DITERIMA" || s === "DIUMUMKAN").length;

  return (
    <section ref={kotak} className="b-dunia" data-panel={panel}>
      <div className="b-layar">
        <Dunia3D adegan={{ status, kamera: b.kamera, pose: b.pose, kirim: !!b.kirim, sorot: b.sorot ?? [] }} nama={DUSUN} cadangan={<Papan status={status} sorot={b.sorot} />} />
        <div className="b-hud" aria-hidden="true">
          <div className="b-hud-jam"><small>menit</small><strong>{b.menit}</strong></div>
          <div className="b-hud-isi">
            <b>{menjawab} / 12 dusun menjawab</b>
            <div className="b-garis"><span style={{ width: `${(menjawab / 12) * 100}%` }} /></div>
            <span>○ belum · ✓ diterima · ✓✓ diumumkan · ! diam</span>
          </div>
        </div>
        <p className="b-catatan">Ilustrasi, bukan peta. Nama dusun fiktif.</p>
      </div>

      <div className="b-lapis">
        <header className="b-panel" data-i="0">
          <div className="b-kartu-3d b-hero">
            <p className="label">Kabar gunung api, sampai ke dusun</p>
            <h1>Kabar resmi sudah keluar. <em>Sudah sampai?</em></h1>
            <p className="b-lead">CALDERA memberi <b>tanda terima</b> pada kabar gunung api. Tiap dusun menjawab, dan BPBD langsung melihat siapa yang masih diam.</p>
            <div className="b-aksi">
              <a className="tombol utama" href="#coba"><Ikon nama="putar" />Coba 15 detik</a>
              <a className="tombol kedua" href="#masalah">Gulir ceritanya</a>
            </div>
          </div>
        </header>

        <section id="masalah" className="b-panel" data-i="1">
          <div className="b-kartu-3d">
            <span className="b-menit">Masalahnya</span>
            <h2 className="b-h2">Terkirim belum tentu sampai</h2>
            <p><b>Semeru, Desember 2021.</b> PVMBG menyatakan peringatan sudah dikeluarkan sebelum awan panas 4 Desember. Sebagian warga mengaku tidak menerimanya.</p>
            <ul className="b-tanya3">
              <li><Kenti pose="menunggu" ukuran={40} />Siapa yang sudah menerima?</li>
              <li><Kenti pose="toa" ukuran={40} />Siapa yang sudah mengumumkan?</li>
              <li><Kenti pose="waspada" ukuran={40} />Dusun mana yang harus didatangi?</li>
            </ul>
            <p className="b-sumber">Sumber: <a href="https://en.tempo.co/amp/1536292/mount-semeru-eruption-warning-issued-on-dec-1-pvmbg-claims" target="_blank" rel="noopener noreferrer">Tempo</a> · <a href="https://kabar24.bisnis.com/read/20211207/15/1474722/warga-sebut-tak-ada-peringatan-dini-erupsi-semeru-pada-1-desember-2021" target="_blank" rel="noopener noreferrer">Bisnis</a></p>
          </div>
        </section>

        {BABAK.map((x, i) => (
          <article key={x.judul} id={i === 0 ? "cara-kerja" : undefined} className="b-panel" data-i={i + 2}>
            <div className="b-kartu-3d">
              <span className="b-menit">{x.menit === "∞" ? "Sesudahnya" : `Menit ${x.menit}`}</span>
              <h2 className="b-h2">{x.judul}</h2>
              <p>{x.teks}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

// Menit (simulasi) saat 11 dusun lain menekan "terima"; Dahlia sengaja tidak pernah menjawab.
const LAIN = [0.5, 1, 1, 0, 1.5, 1.5, 2, 2, 2.5, 3.5, 4, 99];
const KAMU = 3;

function Coba() {
  const [menit, setMenit] = useState(-1); // -1 = belum mulai
  const [terima, setTerima] = useState(false);
  const [umum, setUmum] = useState(false);
  const [petugas, setPetugas] = useState(false);
  const jalan = menit >= 0 && menit < 8;
  useEffect(() => {
    if (!jalan) return;
    const t = setInterval(() => setMenit((m) => m + 0.5), 1000);
    return () => clearInterval(t);
  }, [jalan]);
  const mulai = menit >= 0;
  const ulang = () => { setMenit(-1); setTerima(false); setUmum(false); setPetugas(false); };

  const status: StatusTandaT[] = DUSUN.map((_, i) => {
    if (!mulai) return "BELUM_DIKIRIM";
    if (i === KAMU) return umum ? "DIUMUMKAN" : terima ? "DITERIMA" : menit >= 6 ? "DIAM" : "BELUM_DIKIRIM";
    if (menit >= LAIN[i] + 1.5) return "DIUMUMKAN";
    if (menit >= LAIN[i]) return "DITERIMA";
    return menit >= 6 ? "DIAM" : "BELUM_DIKIRIM";
  });
  const diam = status.filter((s) => s === "DIAM").length;
  const menjawab = status.filter((s) => s === "DITERIMA" || s === "DIUMUMKAN").length;

  const pesan: [Pose, string] = !mulai ? ["melambai", "Ceritanya kamu kepala Dusun Melati. Tekan tombol di HP, lalu jawab secepatnya."]
    : umum ? ["senang", "Mantap. BPBD tahu kabarnya sudah sampai di dusunmu, dan warga bisa membaca teks resminya."]
    : terima ? ["toa", "Sudah diterima. Sekarang umumkan lewat pengeras suara atau grup, lalu tekan tombol kedua."]
    : menit >= 6 ? ["waspada", "Dusunmu ungu. Petugas BPBD akan menelepon atau datang."]
    : menit >= 3 ? ["menunggu", "Lewat menit 3. Kontak cadanganmu sekarang ikut dihubungi."]
    : ["waspada", "Kabar masuk. Jangan diam, tekan “Saya sudah terima”."];

  return (
    <section id="coba" className="b-seksi">
      <p className="label">Coba sendiri, 15 detik</p>
      <h2 className="b-h2">Berani diam? Lihat apa yang terjadi</h2>
      <div aria-live="polite"><Sapa pose={pesan[0]} ukuran={80}>{pesan[1]}</Sapa></div>
      <div className="b-coba">
        <div className="b-hp">
          <span className="b-hp-poni" />
          {!mulai ? (
            <div className="b-hp-isi tengah">
              <Kenti pose="santai" ukuran={110} />
              <p>Belum ada kabar.</p>
              <button type="button" className="tombol utama" onClick={() => setMenit(0)}><Ikon nama="putar" />Putar kabar</button>
            </div>
          ) : (
            <div className="b-hp-isi">
              <div className="b-hp-kop"><Kenti pose="toa" ukuran={64} /><span className="label" style={{ color: "inherit" }}>Simulasi</span><b>Kabar resmi baru</b></div>
              <p className="b-hp-teks">[Teks resmi PVMBG tampil utuh di sini]</p>
              <button type="button" className={`tombol ${terima ? "selesai" : "utama"}`} disabled={terima} onClick={() => setTerima(true)}><Ikon nama="centang" />{terima ? "Sudah terima" : "Saya sudah terima"}</button>
              <button type="button" className={`tombol ${umum ? "selesai umum" : "utama"}`} disabled={!terima || umum} onClick={() => setUmum(true)}><Ikon nama="centang2" />Sudah saya umumkan</button>
              <button type="button" className="b-ulang" onClick={ulang}>Ulangi</button>
            </div>
          )}
        </div>
        <div className="kartu b-bpbd">
          <div className="b-bpbd-atas">
            <div><span className="label">Layar petugas BPBD</span><strong>{menjawab} / 12 dusun menjawab</strong></div>
            <span className="b-waktu">menit {mulai ? menit.toFixed(1).replace(".", ",") : "0"}</span>
          </div>
          <Papan status={status} kamu={KAMU} />
          {diam > 0 && (petugas
            ? <Sapa pose="bantuan" ukuran={56}>Petugas sudah dikirim ke dusun yang diam.</Sapa>
            : <button type="button" className="tombol kedua" onClick={() => setPetugas(true)}><Ikon nama="seru" />Kirim petugas ({diam} dusun diam)</button>)}
          <p className="kecil" style={{ margin: 0 }}>Simulasi di halaman ini saja, tidak mengirim apa pun. 1 detik = setengah menit.</p>
        </div>
      </div>
    </section>
  );
}

const PERAN: { pose: Pose; judul: string; isi: string[]; href: string; aksi: string }[] = [
  { pose: "waspada", judul: "Petugas BPBD", isi: ["Melihat dusun mana yang belum menjawab", "Mengirim petugas ke dusun yang diam", "Menimbang titik bantuan"], href: "/login", aksi: "Coba sebagai petugas" },
  { pose: "toa", judul: "Kepala dusun", isi: ["Cukup buka tautan, tanpa sandi", "Dua tombol: terima dan umumkan", "Catat warga tanpa HP"], href: "/login", aksi: "Coba sebagai kepala dusun" },
  { pose: "melambai", judul: "Warga", isi: ["Pilih dusun, tanpa daftar akun", "Teks resmi layar penuh", "Lihat titik kumpul dan titik ambil bantuan"], href: "/mulai", aksi: "Buka halaman warga" },
];

const TANYA: [string, string][] = [
  ["Apakah ini pengganti sirene atau peringatan resmi?", "Bukan. CALDERA bukan kanal peringatan resmi PVMBG. Kami meneruskan teks resminya utuh, lalu mencatat siapa yang sudah menerima."],
  ["Kalau warga tidak punya HP?", "Kepala dusun mengumumkannya seperti biasa, lalu mencatat berapa rumah yang sudah diberi tahu langsung."],
  ["Kalau tidak ada sinyal?", "Halaman yang pernah dibuka tetap bisa dibaca. Kepala dusun bisa mengabari petugas lewat HT atau telepon dengan menyebut kode kabar."],
  ["Kalau warga diam, apakah dianggap sudah evakuasi?", "Tidak. CALDERA hanya mencatat kabar sudah diterima atau dibaca. Ia tidak menilai siapa yang sudah aman."],
  ["Datanya dari mana?", "Status dan teks resmi dari MAGMA Indonesia (PVMBG, Badan Geologi). Demo memutar ulang data Semeru 19 November 2025. Nama dusun dan orang di demo fiktif."],
];

function Tanya() {
  const [buka, setBuka] = useState(0);
  return (
    <section id="tanya" className="b-seksi">
      <p className="label">Tanya jawab</p>
      <h2 className="b-h2">Tanya Kenti</h2>
      <div className="b-tanya">
        {TANYA.map(([q, a], i) => (
          <div key={q}>
            <button type="button" className="b-q" aria-expanded={buka === i} onClick={() => setBuka(buka === i ? -1 : i)}>{q}</button>
            {buka === i && <div className="b-a naik-anim"><p>{a}</p><Kenti pose={i === 0 ? "maaf" : "senang"} ukuran={56} /></div>}
          </div>
        ))}
      </div>
    </section>
  );
}

export function Beranda() {
  const r = useRouter();
  const garis = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    // Aplikasi terpasang di HP warga langsung ke halaman warga, bukan halaman perkenalan.
    if (window.matchMedia("(display-mode: standalone)").matches) r.replace("/mulai");
  }, [r]);
  useEffect(() => {
    const gulir = () => {
      const sisa = document.documentElement.scrollHeight - innerHeight;
      if (garis.current) garis.current.style.width = `${sisa > 0 ? (scrollY / sisa) * 100 : 0}%`;
    };
    gulir();
    addEventListener("scroll", gulir, { passive: true });
    return () => removeEventListener("scroll", gulir);
  }, []);

  return (
    <div className="b-akar">
      <nav className="b-nav" aria-label="Menu halaman">
        <Merek ukuran={22} />
        <div className="b-nav-tautan"><a href="#masalah">Masalah</a><a href="#cara-kerja">Cara kerja</a><a href="#coba">Coba</a><a href="#tanya">Tanya</a></div>
        <Link className="tombol utama kecil-t" href="/login">Coba demo</Link>
        <span className="b-maju" ref={garis} />
      </nav>

      <Cerita />
      <Coba />

      <section className="b-seksi">
        <p className="label">Siapa memakai apa</p>
        <h2 className="b-h2">Tiga orang, tiga layar sederhana</h2>
        <div className="b-peran">
          {PERAN.map((p) => (
            <article key={p.judul} className="kartu">
              <Kenti pose={p.pose} ukuran={96} />
              <h3>{p.judul}</h3>
              <ul>{p.isi.map((x) => <li key={x}><Ikon nama="centang" ukuran={16} />{x}</li>)}</ul>
              <Link className="tombol kedua kecil-t" href={p.href}>{p.aksi}</Link>
            </article>
          ))}
        </div>
      </section>

      <section className="b-seksi">
        <div className="b-batas">
          <Kenti pose="maaf" ukuran={120} />
          <div>
            <h2 className="b-h2">Yang sengaja tidak kami lakukan</h2>
            <ul>
              <li>Tidak memprediksi letusan dan tidak menafsirkan status gunung.</li>
              <li>Tidak mengubah teks resmi.</li>
              <li>Tidak menyebut tempat atau jalan “aman”.</li>
              <li>Tidak menyimpan nama, nomor, atau lokasi warga.</li>
            </ul>
          </div>
        </div>
      </section>

      <Tanya />

      <footer className="b-kaki">
        <h2 className="b-h2">Sudah paham? Coba langsung.</h2>
        <div className="b-aksi">
          <Link className="tombol utama" href="/login">Coba demo</Link>
          <Link className="tombol kedua" href="/mulai">Saya warga</Link>
        </div>
        <div className="b-barisan" aria-hidden="true">
          {(["melambai", "toa", "tanda-terima", "senang", "bantuan"] as const).map((p) => <Kenti key={p} pose={p} ukuran={110} className="ayun" />)}
        </div>
        <p className="kecil">CALDERA · MAGMA API Hack 2026 · bukan kanal peringatan resmi PVMBG · <Link href="/desain">Desain system</Link></p>
      </footer>
    </div>
  );
}
