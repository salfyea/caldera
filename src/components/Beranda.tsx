"use client";

import Image from "next/image";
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
  { menit: "0", judul: "Kabar resmi masuk", teks: "Kepala dusun dan warga bisa membaca teks PVMBG secara utuh, lengkap dengan sumber dan waktunya.", pose: "toa", status: "bbbbbbbbbbbb", kamera: 2, kirim: true },
  { menit: "1", judul: "Kepala dusun mengonfirmasi penerimaan", teks: "Saat kepala dusun menekan “Saya sudah terima”, tanda terimanya muncul di Peta Diam BPBD.", pose: "tanda-terima", status: "tttbtbttbbbb", kamera: 3, kirim: true },
  { menit: "2", judul: "Kabar diumumkan kepada warga", teks: "Kepala dusun mengumumkan kabar, lalu menekan “Sudah saya umumkan”. Warga bisa membuka pemberitahuan di ponsel untuk membaca teks resminya.", pose: "melambai", status: "uuutubuuttbb", kamera: 4 },
  { menit: "3", judul: "Kontak cadangan mendapat giliran", teks: "Dalam simulasi ini, kontak cadangan dihubungi jika kepala dusun belum menjawab setelah tiga menit.", pose: "menunggu", status: "uuuuuuuuutbb", kamera: 5, sorot: [10, 11] },
  { menit: "6", judul: "BPBD melihat dusun yang perlu ditindaklanjuti", teks: "Setelah enam menit dalam simulasi, Peta Diam menandai dusun yang belum menjawab agar petugas tahu siapa yang perlu ditelepon atau didatangi.", pose: "waspada", status: "uuuuuuuuuuud", kamera: 6, sorot: [11] },
  { menit: "∞", judul: "Warga tahu kapan dan di mana bantuan diambil", teks: "Petugas mencatat bantuan yang tiba. Setelah dikonfirmasi, lokasi dan jadwal pengambilan muncul di halaman dusun.", pose: "bantuan", status: "uuuuuuuuuuuu", kamera: 7 },
];

// Panel 0 = pembuka, 1 = masalah, 2 dan seterusnya = BABAK.
const PEMBUKA: Babak[] = [
  { menit: "0", judul: "", teks: "", pose: "toa", status: "bbbbbbbbbbbb", kamera: 0, kirim: true },
  { menit: "0", judul: "", teks: "", pose: "menunggu", status: "bbbbbbbbbbbb", kamera: 1 },
];

function jumlahJawaban(babak: Babak) {
  return [...babak.status].filter((kode) => KODE[kode] === "DITERIMA" || KODE[kode] === "DIUMUMKAN").length;
}

function Cerita() {
  const [panel, setPanel] = useState(0);
  const kotak = useRef<HTMLElement>(null);
  useEffect(() => {
    const amati = new IntersectionObserver(
      (masuk) => masuk.forEach((e) => e.isIntersecting && setPanel(Number((e.target as HTMLElement).dataset.i))),
      { rootMargin: "-50% 0px -49% 0px" },
    );
    const hp = window.matchMedia("(max-width: 860px)");
    const pasang = () => {
      amati.disconnect();
      const babak = hp.matches ? ".b-langkah > [data-i]" : ".b-naskah > [data-i]";
      kotak.current?.querySelectorAll(`.b-lapis > [data-i], ${babak}`).forEach((el) => amati.observe(el));
    };
    pasang();
    hp.addEventListener("change", pasang);
    return () => { amati.disconnect(); hp.removeEventListener("change", pasang); };
  }, []);
  const b = panel < 2 ? PEMBUKA[panel] : BABAK[panel - 2];
  const status = [...b.status].map((c) => KODE[c]);
  const menjawab = jumlahJawaban(b);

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
        <p className="b-catatan">Ilustrasi dengan nama dusun rekaan. Pilih dusun untuk melihatnya lebih dekat.</p>
      </div>

      <div className="b-lapis">
        <header id="atas" className="b-panel" data-i="0">
          <div className="b-kartu-3d b-hero">
            <p className="label">Informasi gunung api dari PVMBG</p>
            <h1>Sudahkah kabar <span>sampai ke warga?</span></h1>
            <p className="b-lead">Kepala dusun memberi tahu BPBD saat menerima dan mengumumkan kabar resmi. Lewat <b>Peta Diam</b>, BPBD bisa melihat dusun mana yang masih perlu dihubungi.</p>
            <div className="b-aksi">
              <a className="tombol utama" href="#coba"><Ikon nama="putar" />Coba simulasi</a>
              <a className="tombol kedua" href="#radar">Lihat demo radar</a>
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

        <div id="cara-kerja" className="b-alur">
          <div className="b-naskah">
            {BABAK.map((x, i) => (
              <article key={x.judul} className="b-panel" data-i={i + 2} data-aktif={Math.max(panel, 2) === i + 2}>
                <div className="b-kartu-3d">
                  <div className="b-ringkas">
                    <span className="b-menit">{x.menit === "∞" ? "Sesudahnya" : `Menit ${x.menit}`}</span>
                    <span className="b-jumlah">{jumlahJawaban(x)} dari {DUSUN.length} dusun menjawab</span>
                  </div>
                  <div className="b-garis" aria-hidden="true"><span style={{ transform: `scaleX(${jumlahJawaban(x) / DUSUN.length})` }} /></div>
                  <h2 className="b-h2">{x.judul}</h2>
                  <p>{x.teks}</p>
                </div>
              </article>
            ))}
          </div>
          {/* Di HP, penanda ini mengganti babak saat kartu tetap di bawah ilustrasi. */}
          <div className="b-langkah" aria-hidden="true">
            {BABAK.map((x, i) => <div key={x.judul} data-i={i + 2} />)}
          </div>
        </div>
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

  const pesan: [Pose, string] = !mulai ? ["melambai", "Kamu berperan sebagai kepala Dusun Melati. Mulai simulasi, lalu beri tanda terima saat kabar masuk."]
    : umum ? ["senang", "Pengumuman sudah tercatat. BPBD kini tahu kabar itu sudah kamu sampaikan kepada warga."]
    : terima ? ["toa", "Tanda terima sudah tercatat. Umumkan kabar kepada warga, lalu tekan “Sudah saya umumkan”."]
    : menit >= 6 ? ["waspada", "Peta Diam menandai dusunmu sebagai dusun yang perlu dihubungi petugas."]
    : menit >= 3 ? ["menunggu", "Sudah tiga menit. Dalam simulasi ini, giliran kontak cadangan dihubungi."]
    : ["waspada", "Kabar sudah masuk. Tekan “Saya sudah terima” agar BPBD tahu kabar itu sampai."];

  return (
    <section id="coba" className="b-seksi b-seksi-coba">
      <div className="b-judul-seksi">
        <p className="label">Simulasi singkat</p>
        <h2 className="b-h2">Lihat bagaimana satu jawaban mengubah Peta Diam</h2>
      </div>
      <div className="b-coba">
        <div className="b-coba-hp">
          <BingkaiHP jam={mulai ? "10.0" + Math.min(9, Math.floor(menit)) : "10.00"} label="Layar kepala dusun (contoh)">
            {!mulai ? (
              <div className="hp-kosong">
                <Kenti pose="santai" ukuran={104} />
                <p>Belum ada kabar</p>
                <button type="button" className="tombol utama" onClick={() => setMenit(0)}><Ikon nama="putar" />Mulai simulasi</button>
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
              ? <Sapa pose="bantuan" ukuran={48}>Dalam simulasi, pengiriman petugas sudah tercatat.</Sapa>
              : <FuseButton label={`Kirim petugas (${diam} dusun diam)`} doneLabel="Petugas dikirim" undoLabel="Batal" undoWindow={3500} commitOn="fuseEnd" size="md" radius={999} onCommit={() => setPetugas(true)} />)
              : <span className="kecil">Jika masih ada dusun yang belum menjawab pada menit keenam, tombol “Kirim petugas” akan muncul di sini.</span>}
            {mulai && <button type="button" className="b-ulang" onClick={ulang}><Ikon nama="ulang" ukuran={16} />Ulangi</button>}
          </div>
          <p className="kecil" style={{ margin: 0 }}>Simulasi ini hanya berlangsung di halaman ini. Satu detik mewakili 30 detik dalam kejadian.</p>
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
          <p>Bayangkan kamu terpisah dari rombongan saat gelap. Radar Bluetooth membantu kamu melihat sinyal dari ponsel warga atau tim pencari yang sedang memancar di sekitar.</p>
          <ul>
            <li><strong>Beri tanda kepada orang sekitar.</strong> Pilih “Saya butuh bantuan” atau “Saya sudah sampai”. Ponsel lain juga bisa meneruskan tanda bahwa ada kabar resmi.</li>
            <li><strong>Perkirakan arah sinyal.</strong> Gunakan radar untuk mencari ponsel lain. Untuk rute ke titik kumpul, buka peta saat masih terhubung ke internet agar data jalan tersimpan di ponsel.</li>
          </ul>
          <Link className="tombol utama" href="/cari#pasang">Lihat cara memasang aplikasi</Link>
          <p className="kecil">Jangkauan radar masih perlu diukur. Versi 0.7 juga masih menunggu pengujian ulang dengan dua ponsel.</p>
        </div>
        <div className="b-radar-demo">
          <p className="label">Peragaan radar · data contoh</p>
          <div className="b-radar-lingkar" aria-hidden="true">
            <span className="b-radar-posisi" />
            {mencari && <><span className="b-radar-temuan b-radar-warga" /><span className="b-radar-temuan b-radar-tim" /></>}
          </div>
          <p className="b-radar-hasil" role="status">{mencari ? "Dua sinyal terdeteksi dalam peragaan: satu warga yang butuh bantuan dan satu tim pencari." : "Tampilkan sinyal untuk melihat cara membaca radar."}</p>
          <button type="button" className="tombol kedua" onClick={() => setMencari(!mencari)}>{mencari ? "Reset peragaan" : "Tampilkan sinyal contoh"}</button>
        </div>
      </div>
    </section>
  );
}

const PERAN: { pose: Pose; judul: string; isi: string; href: string }[] = [
  { pose: "waspada", judul: "Petugas BPBD", isi: "Pantau dusun yang belum menjawab di Peta Diam.", href: "/login" },
  { pose: "toa", judul: "Kepala dusun", isi: "Beri tanda terima dan teruskan kabar ke warga.", href: "/login" },
  { pose: "bantuan", judul: "Petugas desa", isi: "Kelola kontak dusun dan catat bantuan yang tiba.", href: "/login" },
  { pose: "melambai", judul: "Warga", isi: "Baca kabar dusun dan lihat lokasi titik kumpul.", href: "/mulai" },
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
          <h2 id="ajak" className="b-h2">Coba CALDERA dari peran yang kamu pilih</h2>
          <p>Lihat bagaimana kabar diterima, diumumkan, dan ditindaklanjuti. Nama warga dan dusun dalam demo ini rekaan.</p>
          <div className="b-aksi">
            <Link className="tombol utama" href="/login">Coba demo</Link>
            <Link className="tombol kedua" href="/mulai">Saya warga</Link>
          </div>
        </div>
        <div className="b-ajak-map">
          <FolderFloat items={MAP_DEMO} label="Pilih peran" sublabel="4 peran demo" trigger="click" onSelect={(v) => r.push(v)} folderColor="#5a3f2d" frontColor="#8a6649" paperColor="#fbf1e1" itemColor="#fffdf9" itemTextColor="#241c17" labelColor="#fbf1e1" width={220} height={160} />
        </div>
      </section>

      <div className="b-barisan" aria-hidden="true">
        {(["melambai", "toa", "tanda-terima", "senang", "bantuan"] as const).map((p) => <Kenti key={p} pose={p} ukuran={96} />)}
      </div>
      <div className="b-kaki-bawah">
        <div className="b-kaki-lomba">
          <div className="b-kaki-merek">
            <Merek ukuran={22} />
            <p>Tim <strong>Boboiboy magma mahu tampil</strong></p>
            <p>Peserta MAGMA API Hack 2026</p>
          </div>
          <div className="b-kaki-logo">
            <Image src="/kementerian-esdm.png" alt="Kementerian ESDM" width={148} height={60} />
            <Image src="/universitas-indonesia.png" alt="Universitas Indonesia" width={64} height={64} />
          </div>
        </div>
        <nav className="b-kaki-kolom" aria-label="Tautan di bagian bawah halaman">
          <div><strong>Coba</strong><Link href="/login">Masuk ke demo</Link><Link href="/mulai">Halaman warga</Link><a href="#coba">Simulasi Peta Diam</a></div>
          <div><strong>Pelajari</strong><a href="#cara-kerja">Cara kerja</a><a href="#radar">Radar Bluetooth</a><a href="#tanya">Tanya jawab</a><Link href="/desain">Sistem desain</Link></div>
          <div><strong>Sumber data</strong><a href="https://magma.esdm.go.id" target="_blank" rel="noopener noreferrer">MAGMA Indonesia, PVMBG</a><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap contributors</a></div>
        </nav>
      </div>
      <p className="b-kaki-catatan kecil">CALDERA bukan kanal peringatan resmi PVMBG. Ikuti arahan petugas dan sumber resmi.</p>
    </footer>
  );
}

const TAUTAN = [
  { label: "Beranda", href: "#atas" },
  { label: "Cara kerja", href: "#cara-kerja" },
  { label: "Peta Diam", href: "#coba" },
  { label: "Demo radar", href: "#radar" },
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
            <h2 className="b-h2">Lihat cara memakai CALDERA</h2>
          </div>
          <video className="b-video" controls playsInline preload="metadata" src="/video/caldera.mp4" />
        </section>
      )}

      <section id="peran" className="b-seksi" aria-labelledby="judul-peran">
        <h2 className="b-h2" id="judul-peran">Pilih peranmu</h2>
        <div className="b-peran">
          {PERAN.map((p) => (
            <Link className="b-peran-kartu" key={p.judul} href={p.href}>
              <h3><Kenti pose={p.pose} ukuran={44} />{p.judul}<Ikon nama="lanjut" ukuran={18} /></h3>
              <p>{p.isi}</p>
            </Link>
          ))}
        </div>
      </section>

      <Tanya />
      <Kaki />
    </div>
  );
}
