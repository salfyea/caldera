"use client";

import "leaflet/dist/leaflet.css";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Ikon } from "@/components/Ikon";
import { Jendela } from "@/components/Jendela";
import { Kenti } from "@/components/Merek";
import { NavPil } from "@/components/NavPil";
import { pasangLapisan } from "@/lib/lapisanPeta";
import { Sapa } from "@/components/Sapa";
import { BARANG, KEJADIAN, KUIS, SUMBER_BNPB, TAHAP } from "@/lib/siaga";

const KUNCI = "caldera:tas";
const Sumber = () => <p className="kecil">Disarikan dari <a href={SUMBER_BNPB.url} target="_blank" rel="noopener noreferrer">{SUMBER_BNPB.judul}</a>.</p>;

function TasSiaga() {
  const [ada, setAda] = useState<string[]>([]);
  useEffect(() => {
    try {
      const x = JSON.parse(localStorage.getItem(KUNCI) ?? "[]");
      if (Array.isArray(x)) setAda(x.filter((i) => typeof i === "string"));
    } catch { /* simpanan rusak: mulai kosong */ }
  }, []);
  const ganti = (id: string) => setAda((lama) => {
    const baru = lama.includes(id) ? lama.filter((x) => x !== id) : [...lama, id];
    try { localStorage.setItem(KUNCI, JSON.stringify(baru)); } catch { /* mode privat */ }
    return baru;
  });
  const n = BARANG.filter((b) => ada.includes(b.id)).length;
  return (
    <section id="tas" className="siaga-seksi">
      <h2>Tas siaga</h2>
      <Sapa pose={n === BARANG.length ? "senang" : "melambai"}>{n === BARANG.length ? "Lengkap! Taruh tasnya dekat pintu." : "Centang yang sudah ada di tasmu. Tersimpan di HP ini saja."}</Sapa>
      <div className="siaga-maju" role="progressbar" aria-valuenow={n} aria-valuemin={0} aria-valuemax={BARANG.length} aria-label="Barang siap">
        <span style={{ width: `${(n / BARANG.length) * 100}%` }} />
      </div>
      <p style={{ margin: 0 }}><strong>{n} dari {BARANG.length} siap</strong></p>
      <ul className="siaga-barang">
        {BARANG.map((b) => (
          <li key={b.id}>
            <label data-ada={ada.includes(b.id)}>
              <input type="checkbox" checked={ada.includes(b.id)} onChange={() => ganti(b.id)} />
              <span><b>{b.nama}</b>{b.tim && <em className="chip">Saran tim CALDERA</em>}<small>{b.ket}</small></span>
            </label>
          </li>
        ))}
      </ul>
      <Sumber />
    </section>
  );
}

function Erupsi() {
  const [pilih, setPilih] = useState("saat");
  const t = TAHAP.find((x) => x.id === pilih) ?? TAHAP[0];
  return (
    <section id="erupsi" className="siaga-seksi">
      <h2>Kalau gunung erupsi</h2>
      <div className="siaga-tab" role="tablist">
        {TAHAP.map((x) => <button key={x.id} type="button" role="tab" aria-selected={x.id === pilih} className={`tombol ${x.id === pilih ? "utama" : "kedua"} kecil-t`} onClick={() => setPilih(x.id)}>{x.nama}</button>)}
      </div>
      <ol className="siaga-langkah" role="tabpanel">{t.isi.map((s) => <li key={s}>{s}</li>)}</ol>
      <p className="kartu">Kalau petugas atau PVMBG memberi arahan yang lebih baru, <strong>ikuti arahan itu</strong>.</p>
      <Sumber />
    </section>
  );
}

function Cerita() {
  const el = useRef<HTMLDivElement>(null);
  const [buka, setBuka] = useState<string | null>(null);
  useEffect(() => {
    let peta: import("leaflet").Map | null = null;
    let hidup = true;
    (async () => {
      const L = (await import("leaflet")).default;
      if (!hidup || !el.current) return;
      peta = L.map(el.current, { scrollWheelZoom: false }).setView([-8.15, 112.99], 11);
      void pasangLapisan(L, peta, { penandaGunung: false });
      const titik: [string, [number, number], string][] = [["Puncak Semeru", [-8.1077, 112.9224], "2025"], ["Desa Sumberwuluh (pilot)", [-8.1836, 113.0389], "2021"]];
      for (const [nama, ll, id] of titik) {
        L.marker(ll, { title: nama, icon: L.divIcon({ className: "", iconSize: [0, 0], html: `<div class="pin"><b style="background:var(--g-kopi);color:#fff">●</b><small>${nama}</small></div>` }) })
          .on("click", () => setBuka(id))
          .addTo(peta);
      }
    })();
    return () => { hidup = false; peta?.remove(); };
  }, []);
  const k = KEJADIAN.find((x) => x.id === buka);
  return (
    <section id="cerita" className="siaga-seksi">
      <h2>Cerita Semeru</h2>
      <p style={{ margin: 0 }}>Ketuk titik di peta atau kartu kejadian. Arsiran coklat adalah kawasan rawan bencana (peta KRB pemerintah, terbit 1996); garis putus-putus adalah area pesan peringatan PVMBG terbaru, bukan keadaan saat kejadian lama di bawah. Ikuti petugas.</p>
      <div><div ref={el} className="peta" style={{ height: 320 }} role="application" aria-label="Peta lokasi Gunung Semeru dan desa pilot" /></div>
      <div className="siaga-kejadian">
        {KEJADIAN.map((x) => (
          <button key={x.id} type="button" className="kartu" onClick={() => setBuka(x.id)}>
            <span className="kecil">{x.kapan}</span>
            <b>{x.judul}</b>
            <span className="kecil">Lihat rincian <Ikon nama="lanjut" ukuran={14} /></span>
          </button>
        ))}
      </div>
      {k && (
        <Jendela atas={<span className="chip">{k.kapan}</span>} judul={k.judul} onTutup={() => setBuka(null)}>
          <div className="jendela-dua">
            <section className="jendela-ringkas"><span className="kecil">Apa yang terjadi</span><p>{k.ringkas}</p></section>
            <div className="tumpuk">
              <p style={{ margin: 0 }}><strong>Pelajarannya:</strong> {k.pelajaran}</p>
              <dl className="jendela-data">
                {k.sumber.map((s) => <div key={s.url}><dt>Sumber</dt><dd><a href={s.url} target="_blank" rel="noopener noreferrer">{s.nama}</a></dd></div>)}
              </dl>
            </div>
          </div>
        </Jendela>
      )}
    </section>
  );
}

function Kuis() {
  const [no, setNo] = useState(0);
  const [jawab, setJawab] = useState<number | null>(null);
  const [skor, setSkor] = useState(0);
  const selesai = no >= KUIS.length;
  const q = KUIS[no];
  return (
    <section id="kuis" className="siaga-seksi">
      <h2>Kuis singkat</h2>
      {selesai ? (
        <div className="kartu tumpuk tengah">
          <Kenti pose={skor === KUIS.length ? "senang" : "melambai"} ukuran={120} />
          <p style={{ margin: 0 }}><strong>Benar {skor} dari {KUIS.length}.</strong> {skor === KUIS.length ? "Siap semua!" : "Coba lagi supaya makin ingat."}</p>
          <button type="button" className="tombol utama" onClick={() => { setNo(0); setSkor(0); setJawab(null); }}>Ulangi kuis</button>
        </div>
      ) : (
        <div className="kartu tumpuk">
          <span className="kecil">Pertanyaan {no + 1} dari {KUIS.length}</span>
          <strong style={{ fontSize: 20 }}>{q.tanya}</strong>
          {q.pilihan.map((p, i) => (
            <button key={p} type="button" className={`tombol ${jawab !== null && i === q.benar ? "utama" : "kedua"}`} disabled={jawab !== null} onClick={() => { setJawab(i); if (i === q.benar) setSkor((s) => s + 1); }}>
              {jawab !== null && i === q.benar ? "✓ " : jawab === i ? "✕ " : ""}{p}
            </button>
          ))}
          {jawab !== null && (
            <div role="status" className="tumpuk">
              <p style={{ margin: 0 }}><strong>{jawab === q.benar ? "Benar." : "Belum tepat."}</strong> {q.jelas}</p>
              <button type="button" className="tombol utama" onClick={() => { setNo(no + 1); setJawab(null); }}>Lanjut</button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

const BAGIAN = [
  { label: "Tas siaga", href: "#tas" },
  { label: "Saat erupsi", href: "#erupsi" },
  { label: "Cerita Semeru", href: "#cerita" },
  { label: "Kuis", href: "#kuis" },
  { label: "Cari warga", href: "#cari" },
];

export function Siaga() {
  return (
    <>
      <NavPil tautan={BAGIAN} diSiaga />
      <main className="siaga">
        <header className="siaga-kepala">
          <Kenti pose="waspada" ukuran={120} />
          <div>
            <h1>Siaga sebelum abu turun</h1>
            <p>Siapkan tas, kenali yang harus dilakukan, dan pelajari kejadian nyata. Halaman ini tetap bisa dibuka tanpa sinyal setelah sekali dimuat.</p>
          </div>
        </header>
        <TasSiaga />
        <Erupsi />
        <Cerita />
        <Kuis />
        <section id="cari" className="siaga-seksi">
          <h2>Belum sampai pos? Cari warga lewat Bluetooth</h2>
          <ol className="siaga-langkah">
            <li>HP warga memancarkan tanda lewat aplikasi CALDERA Cari, walau tanpa sinyal seluler.</li>
            <li>Tim pencari di dekatnya melihat perkiraan jarak dan arah.</li>
            <li>Sampai di pos, warga menekan “sudah sampai” dan tandanya mati.</li>
          </ol>
          <Link className="tombol utama" href="/cari">Lihat cara kerja dan cara pasang</Link>
          <p className="kecil" style={{ margin: 0 }}>Prototipe, aplikasi Android terpisah, hanya untuk jarak dekat.</p>
        </section>
        <p className="kecil" style={{ textAlign: "center" }}>CALDERA bukan kanal peringatan resmi PVMBG. <Link href="/">Kembali ke beranda</Link></p>
      </main>
    </>
  );
}
