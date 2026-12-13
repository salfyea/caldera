"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BingkaiHP } from "@/components/BingkaiHP";
import { Dunia3D } from "@/components/Dunia3D";
import { Ikon } from "@/components/Ikon";
import { Kenti, Merek, type Pose } from "@/components/Merek";
import { NavPil } from "@/components/NavPil";
import { TiraiPembuka } from "@/components/PemuatKenti";
import { TAMPIL_STATUS } from "@/components/PenandaStatusTandaTerima";
import { Sapa } from "@/components/Sapa";
import FolderFloat from "@/components/rb/FolderFloat";
import FuseButton from "@/components/rb/FuseButton";
import LetterGlitch from "@/components/rb/LetterGlitch";
import StatusMark from "@/components/rb/StatusMark";
import type { StatusTandaT } from "@/lib/schema";

const DUSUN = ["Kenanga", "Cempaka", "Anggrek", "Melati", "Teratai", "Flamboyan", "Seruni", "Tanjung", "Kamboja", "Soka", "Wijaya Kusuma", "Dahlia"];
const KODE: Record<string, StatusTandaT> = { b: "BELUM_DIKIRIM", t: "DITERIMA", u: "DIUMUMKAN", d: "DIAM" };

function Papan({ status, sorot = [], kamu }: { status: StatusTandaT[]; sorot?: number[]; kamu?: number }) {
  return (
    <ul className="b-papan">
      {DUSUN.map((n, i) => {
        const t = TAMPIL_STATUS[status[i]];
        return (
          <li key={n} style={{ background: t.gradasi, color: t.warna }} className={sorot.includes(i) || kamu === i ? "b-sorot" : undefined} data-status={status[i]}>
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
  { menit: "1", judul: "Kepala dusun menekan “Saya sudah terima”", teks: "Satu tombol besar di HP. Tandanya terbang balik ke posko, dan dusunnya berubah cokelat muda di layar BPBD.", pose: "tanda-terima", status: "tttbtbttbbbb", kamera: 3, kirim: true },
  { menit: "2", judul: "Diumumkan, lalu warga membaca", teks: "Selesai mengumumkan, kepala dusun menekan tombol kedua. Warga yang menyalakan notifikasi bisa membuka layar penuh berisi teks resmi.", pose: "melambai", status: "uuutubuuttbb", kamera: 4 },
  { menit: "3", judul: "Belum menjawab? Cadangan dihubungi", teks: "Tidak perlu ada yang mengingat-ingat. Dusun yang belum menjawab otomatis dialihkan ke kontak cadangan.", pose: "menunggu", status: "uuuuuuuuutbb", kamera: 5, sorot: [10, 11] },
  { menit: "6", judul: "Masih diam? Petugas yang datang", teks: "Dusunnya berubah merah anggur. BPBD menelepon atau mendatangi. Menit 3 dan 6 adalah angka untuk demo.", pose: "waspada", status: "uuuuuuuuuuud", kamera: 6, sorot: [11] },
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
          <div className="b-hud-jam"><small>Menit</small><strong>{b.menit}</strong></div>
          <div className="b-hud-isi">
            <b>{menjawab} dari 12 dusun menjawab</b>
            <div className="b-garis"><span style={{ transform: `scaleX(${menjawab / 12})` }} /></div>
            <span className="b-hud-legenda">
              {(Object.keys(TAMPIL_STATUS) as StatusTandaT[]).map((s) => <span key={s}><i style={{ background: TAMPIL_STATUS[s].gradasi }} />{TAMPIL_STATUS[s].label}</span>)}
            </span>
          </div>
        </div>
        <p className="b-catatan">Ilustrasi, bukan peta. Nama dusun fiktif. Arahkan kursor ke dusun, klik untuk mendekat.</p>
      </div>

      <div className="b-lapis">
        <header id="atas" className="b-panel" data-i="0">
          <div className="b-kartu-3d b-hero">
            <p className="label">Kabar gunung api, sampai ke dusun</p>
            <h1>Kabar resmi sudah keluar. <span>Sudah sampai?</span></h1>
            <p className="b-lead">CALDERA memberi <b>tanda terima</b> pada kabar gunung api. Tiap dusun menjawab, dan BPBD langsung melihat siapa yang masih diam.</p>
            <div className="b-aksi">
              <a className="tombol utama" href="#coba"><Ikon nama="putar" />Coba 15 detik</a>
              <a className="tombol kedua" href="#radar">Lihat radar offline</a>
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
    : menit >= 6 ? ["waspada", "Dusunmu merah anggur. Petugas BPBD akan menelepon atau datang."]
    : menit >= 3 ? ["menunggu", "Lewat menit 3. Kontak cadanganmu sekarang ikut dihubungi."]
    : ["waspada", "Kabar masuk. Jangan diam, tekan “Saya sudah terima”."];

  return (
    <section id="coba" className="b-seksi b-seksi-coba">
      <div className="b-judul-seksi">
        <p className="label">Coba sendiri, 15 detik</p>
        <h2 className="b-h2">Berani diam? Lihat apa yang terjadi</h2>
      </div>
      <div className="b-coba">
        <div className="b-coba-hp">
          <BingkaiHP jam={mulai ? "10.0" + Math.min(9, Math.floor(menit)) : "10.00"} label="Layar kepala dusun (contoh)">
            {!mulai ? (
              <div className="hp-kosong">
                <Kenti pose="santai" ukuran={104} />
                <p>Belum ada kabar</p>
                <button type="button" className="tombol utama" onClick={() => setMenit(0)}><Ikon nama="putar" />Putar kabar</button>
              </div>
            ) : (
              <div className="hp-kades">
                <div className="hp-kepala">
                  <Merek ukuran={14} />
                  <span>Kepala dusun · Melati</span>
                </div>
                <div className="hp-jejak">
                  <StatusMark status="done" size={18} label="Kabar masuk" fontSize={13} strike={false} />
                  <StatusMark status={terima ? "done" : menit >= 6 ? "failed" : "running"} size={18} label="Sudah terima" fontSize={13} strike={false} doneColor="#c8955f" />
                  <StatusMark status={umum ? "done" : terima ? "running" : "pending"} size={18} label="Sudah diumumkan" fontSize={13} strike={false} doneColor="#3d2b1f" />
                </div>
                <div className="hp-resmi">
                  <span className="hp-resmi-tab"><Ikon nama="dokumen" ukuran={14} />Teks resmi PVMBG</span>
                  <p>[Teks resmi PVMBG tampil utuh di sini]</p>
                </div>
                <div className="hp-tombol-grup">
                  <button type="button" className={`tombol ${terima ? "selesai" : "utama"}`} disabled={terima} onClick={() => setTerima(true)}><Ikon nama="centang" />{terima ? "Sudah terima" : "Saya sudah terima"}</button>
                  <button type="button" className={`tombol ${umum ? "selesai umum" : "utama"}`} disabled={!terima || umum} onClick={() => setUmum(true)}><Ikon nama="centang2" />Sudah saya umumkan</button>
                </div>
              </div>
            )}
          </BingkaiHP>
          <div aria-live="polite" className="b-coba-sapa"><Sapa pose={pesan[0]} ukuran={64}>{pesan[1]}</Sapa></div>
        </div>

        <div className="b-bpbd">
          <div className="b-bpbd-atas">
            <div>
              <span className="kecil">Layar petugas BPBD</span>
              <strong><span className="b-angka">{menjawab}</span> dari 12 dusun menjawab</strong>
            </div>
            <span className="b-waktu">menit {mulai ? menit.toFixed(1).replace(".", ",") : "0,0"}</span>
          </div>
          <Papan status={status} kamu={KAMU} />
          <div className="b-bpbd-bawah">
            {diam > 0 ? (petugas
              ? <Sapa pose="bantuan" ukuran={48}>Petugas sudah dikirim ke dusun yang diam.</Sapa>
              : <FuseButton label={`Kirim petugas (${diam} dusun diam)`} doneLabel="Petugas dikirim" undoLabel="Batal" undoWindow={3500} commitOn="fuseEnd" size="md" radius={999} onCommit={() => setPetugas(true)} />)
              : <span className="kecil">Dusun yang diam sampai menit 6 muncul di sini dengan tombol kirim petugas.</span>}
            {mulai && <button type="button" className="b-ulang" onClick={ulang}><Ikon nama="ulang" ukuran={16} />Ulangi</button>}
          </div>
          <p className="kecil" style={{ margin: 0 }}>Hanya peragaan di halaman ini, tidak mengirim apa pun. 1 detik = setengah menit.</p>
        </div>
      </div>
    </section>
  );
}

function RadarOffline() {
  const [mencari, setMencari] = useState(false);
  return (
    <section id="radar" className="b-seksi" aria-labelledby="judul-radar">
      <div className="b-radar">
        <div className="b-radar-cerita">
          <p className="label">Prototipe Android</p>
          <h2 id="judul-radar" className="b-h2">Gelap. Sinyal seluler hilang. Ada siapa di dekatmu?</h2>
          <p>Bayangkan kamu terpisah dari rombongan. Lewat radar Bluetooth, HP warga dan tim pencari yang aktif memancarkan sinyal bisa terlihat di radar HP sekitar.</p>
          <ul>
            <li><strong>Kirim tanda singkat.</strong> Pilih “Saya butuh bantuan” atau “Saya sudah sampai”. HP lain juga bisa meneruskan tanda bahwa ada kabar resmi.</li>
            <li><strong>Lihat arah perkiraan.</strong> Radar membantu mencari HP lain. Untuk melihat rute ke titik kumpul, buka peta lebih dulu saat masih ada internet agar tersimpan di HP.</li>
          </ul>
          <Link className="tombol utama" href="/cari">Lihat cara pasang APK</Link>
          <p className="kecil">Fitur Bluetooth versi 0.6 belum diuji ulang di dua HP. Jangkauan belum diukur.</p>
        </div>
        <div className="b-radar-demo">
          <p className="label">Peragaan radar · data contoh</p>
          <div className="b-radar-lingkar" aria-hidden="true">
            <span className="b-radar-posisi" />
            {mencari && <><span className="b-radar-temuan b-radar-warga" /><span className="b-radar-temuan b-radar-tim" /></>}
          </div>
          <p className="b-radar-hasil" role="status">{mencari ? "2 sinyal contoh · 1 warga butuh bantuan · 1 tim pencari" : "Belum ada sinyal contoh di radar."}</p>
          <button type="button" className="tombol kedua" onClick={() => setMencari(!mencari)}>{mencari ? "Reset peragaan" : "Tampilkan sinyal contoh"}</button>
        </div>
      </div>
    </section>
  );
}

const PERAN: { pose: Pose; judul: string; layar: string; isi: string[]; href: string; aksi: string }[] = [
  { pose: "waspada", judul: "Petugas BPBD", layar: "Peta Diam", isi: ["Melihat dusun mana yang belum menjawab", "Mengirim petugas ke dusun yang diam", "Menimbang titik bantuan"], href: "/login", aksi: "Coba sebagai petugas" },
  { pose: "toa", judul: "Kepala dusun", layar: "Dua tombol", isi: ["Cukup buka tautan, tanpa sandi", "Terima, lalu umumkan", "Catat warga tanpa HP"], href: "/login", aksi: "Coba sebagai kepala dusun" },
  { pose: "bantuan", judul: "Pemerintah desa", layar: "Dasbor desa", isi: ["Kelola kontak tiap dusun", "Catat dan konfirmasi bantuan tiba"], href: "/login", aksi: "Coba sebagai petugas desa" },
  { pose: "melambai", judul: "Warga", layar: "Kabar Warga", isi: ["Pilih dusun, tanpa daftar akun", "Teks resmi layar penuh", "Titik kumpul dan titik ambil bantuan"], href: "/mulai", aksi: "Buka halaman warga" },
];

const TANYA: [string, string][] = [
  ["Apakah ini pengganti sirene atau peringatan resmi?", "Bukan. CALDERA bukan kanal peringatan resmi PVMBG. Kami meneruskan teks resminya utuh, lalu mencatat siapa yang sudah menerima."],
  ["Kalau warga tidak punya HP?", "Kepala dusun mengumumkannya seperti biasa, lalu mencatat berapa rumah yang sudah diberi tahu langsung."],
  ["Kalau tidak ada sinyal?", "Halaman yang pernah dibuka tetap bisa dibaca dari penyimpanan HP. APK Android punya prototipe radar Bluetooth untuk bertukar tanda bantuan dengan HP di sekitar."],
  ["Kalau warga diam, apakah dianggap sudah evakuasi?", "Tidak. CALDERA hanya mencatat kabar sudah diterima atau dibaca. Ia tidak menilai siapa yang sudah aman."],
  ["Datanya dari mana?", "Status dan teks resmi dari MAGMA Indonesia (PVMBG, Badan Geologi). Demo memutar ulang data Semeru 19 November 2025. Nama dusun dan orang di demo fiktif."],
];

function Tanya() {
  const [buka, setBuka] = useState(0);
  return (
    <section id="tanya" className="b-seksi">
      <div className="b-tanya-grid">
        <div className="b-judul-seksi">
          <p className="label">Tanya jawab</p>
          <h2 className="b-h2">Tanya Kenti</h2>
          <Kenti pose={buka === 0 ? "maaf" : buka < 0 ? "santai" : "senang"} ukuran={140} />
        </div>
        <div className="b-tanya">
          {TANYA.map(([q, a], i) => (
            <div key={q} className="b-tanya-item" data-buka={buka === i ? "1" : "0"}>
              <button type="button" className="b-q" aria-expanded={buka === i} onClick={() => setBuka(buka === i ? -1 : i)}>
                <span>{q}</span><Ikon nama="lanjut" ukuran={18} />
              </button>
              {buka === i && <p className="b-a naik-anim">{a}</p>}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const MAP_DEMO = [
  { label: "Petugas BPBD", value: "/login" },
  { label: "Kepala dusun", value: "/login" },
  { label: "Petugas desa", value: "/login" },
  { label: "Warga", value: "/mulai" },
];

function Kaki() {
  const r = useRouter();
  return (
    <footer className="b-kaki">
      <section className="b-ajak" aria-labelledby="ajak">
        <div className="b-ajak-latar" aria-hidden="true">
          <LetterGlitch lightMode characters="YASUDAH0123456789KQ7M" glitchColors={["#c9a47e", "#8a6649", "#e2c69c"]} baseColor="#8a6649" baseOpacity={0.07} density={0.55} glitchAmount={0.18} speed={0.5} fontSize={15} edgeFade={0.6} centerFade={0.55} clickEffect="none" intro={false} />
        </div>
        <div className="b-ajak-teks">
          <h2 id="ajak" className="b-h2">Sudah paham? Coba sebagai salah satu dari mereka</h2>
          <p>Buka map demo dan pilih satu peran. Semua orang dan dusun di demo fiktif.</p>
          <div className="b-aksi">
            <Link className="tombol utama" href="/login">Coba demo</Link>
            <Link className="tombol kedua" href="/mulai">Saya warga</Link>
          </div>
        </div>
        <div className="b-ajak-map">
          <FolderFloat items={MAP_DEMO} label="Map demo" sublabel="4 peran" trigger="click" onSelect={(v) => r.push(v)} folderColor="#5a3f2d" frontColor="#8a6649" paperColor="#fbf1e1" itemColor="#fffdf9" itemTextColor="#241c17" labelColor="#fbf1e1" width={220} height={160} />
        </div>
      </section>

      <div className="b-barisan" aria-hidden="true">
        {(["melambai", "toa", "tanda-terima", "senang", "bantuan"] as const).map((p) => <Kenti key={p} pose={p} ukuran={96} />)}
      </div>
      <div className="b-kaki-bawah">
        <div className="b-kaki-merek">
          <Merek ukuran={22} />
          <p className="kecil">Tanda terima untuk kabar gunung api. Dibuat untuk MAGMA API Hack 2026.</p>
        </div>
        <nav className="b-kaki-kolom" aria-label="Tautan kaki">
          <div><strong>Coba</strong><Link href="/login">Masuk demo</Link><Link href="/mulai">Halaman warga</Link><a href="#coba">Coba 15 detik</a></div>
          <div><strong>Pelajari</strong><a href="#cara-kerja">Cara kerja</a><a href="#tanya">Tanya jawab</a><Link href="/desain">Desain system</Link></div>
          <div><strong>Sumber data</strong><a href="https://magma.esdm.go.id" target="_blank" rel="noopener noreferrer">MAGMA Indonesia, PVMBG</a><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap contributors</a></div>
        </nav>
      </div>
      <p className="b-kaki-catatan kecil">CALDERA bukan kanal peringatan resmi PVMBG. Ikuti arahan petugas dan sumber resmi.</p>
    </footer>
  );
}

const TAUTAN = [
  { label: "Beranda", href: "#atas" },
  { label: "Masalah", href: "#masalah" },
  { label: "Cara kerja", href: "#cara-kerja" },
  { label: "Coba", href: "#coba" },
  { label: "Radar offline", href: "#radar" },
  { label: "Peran", href: "#peran" },
  { label: "Tanya", href: "#tanya" },
];

export function Beranda({ adaVideo = false }: { adaVideo?: boolean }) {
  const r = useRouter();
  useEffect(() => {
    // Aplikasi terpasang di HP warga langsung ke halaman warga, bukan halaman perkenalan.
    if (window.matchMedia("(display-mode: standalone)").matches) r.replace("/mulai");
  }, [r]);

  return (
    <div className="b-akar">
      <TiraiPembuka />
      <NavPil tautan={TAUTAN} />

      <Cerita />
      <Coba />
      <RadarOffline />

      {adaVideo && (
        <section id="video" className="b-seksi">
          <div className="b-judul-seksi">
            <p className="label">Video</p>
            <h2 className="b-h2">Lihat CALDERA dipakai</h2>
          </div>
          <video className="b-video" controls playsInline preload="metadata" src="/video/caldera.mp4" />
        </section>
      )}

      <section id="peran" className="b-seksi">
        <div className="b-judul-seksi">
          <p className="label">Siapa memakai apa</p>
          <h2 className="b-h2">Satu kabar, tugas tiap peran</h2>
        </div>
        <div className="b-peran">
          {PERAN.map((p) => (
            <article key={p.judul} className="b-peran-kartu">
              <div className="b-peran-atas">
                <Kenti pose={p.pose} ukuran={72} />
                <div><h3>{p.judul}</h3><span className="kecil">Layar: {p.layar}</span></div>
              </div>
              <ul>{p.isi.map((x) => <li key={x}><Ikon nama="centang" ukuran={16} />{x}</li>)}</ul>
              <Link className="tautan-kecil" href={p.href}>{p.aksi}<Ikon nama="lanjut" ukuran={16} /></Link>
            </article>
          ))}
        </div>
      </section>

      <Tanya />
      <Kaki />
    </div>
  );
}
