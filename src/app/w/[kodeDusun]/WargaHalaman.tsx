"use client";

import { Sapa } from "@/components/Sapa";
import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { Atribusi } from "@/components/Atribusi";
import { DaftarAbsen, useAkunWarga } from "@/components/DaftarAbsen";
import { MintaTolong, useBantuan } from "@/components/MintaTolong";
import { RuteEvakuasi } from "@/components/RuteEvakuasi";
import { Ikon } from "@/components/Ikon";
import { KartuCari } from "@/components/KartuCari";
import { KenalanWarga } from "@/components/KenalanWarga";
import { LayarPeringatan } from "@/components/LayarPeringatan";
import { Kenti, Kepala } from "@/components/Merek";
import { KartuCuaca } from "@/components/KartuCuaca";
import { KotakTeksResmi } from "@/components/KotakTeksResmi";
import { PanduanTigaLangkah } from "@/components/PanduanTigaLangkah";
import { PenandaLuring } from "@/components/StatusMuat";
import { LayarMemuat } from "@/components/PemuatKenti";
import StatusMark from "@/components/rb/StatusMark";
import { beritahu } from "@/lib/beritahu";
import { TitikAmbil } from "@/components/TitikAmbil";
import { PetaPosko, type Fokus } from "@/components/PetaPosko";
import { TombolBesar } from "@/components/TombolBesar";
import { aplikasi } from "@/lib/aplikasi";
import { MenuPratinjau, usePratinjau } from "@/components/MenuPratinjau";
import { useWarga } from "@/lib/useWarga";
import { jamWib } from "@/lib/waktu";

const KUNCI_KENALAN = "caldera:kenalan-selesai";
const kunciLayar = (kejadianId: string) => `caldera:layar:${kejadianId}`;

export function WargaHalaman({ kodeDusun }: { kodeDusun: string }) {
  const { data, status, disimpan, sudah, catat } = useWarga(kodeDusun);
  const [privasi, setPrivasi] = useState<boolean | null>(null);
  const [galat, setGalat] = useState<string | null>(null);
  const [fokus, setFokus] = useState<Fokus>(null);
  const [modeRute, setModeRute] = useState(false);
  const lihat = (t: { lat: number; lng: number }) => {
    setModeRute(false);
    setFokus({ lat: t.lat, lng: t.lng, ke: Date.now() });
  };
  const { akun, demo, setAkun } = useAkunWarga();
  const bantuan = useBantuan(!!akun);
  // Identitas tetap supaya rute tidak dihitung ulang tiap kali halaman memuat data.
  const kunciRute = JSON.stringify([data?.titikKumpul, data?.titikLain, data?.ruasTutup, bantuan.petugas]);
  const rute = useMemo(() => ({
    tujuan: [...(data?.titikKumpul ?? []), ...(data?.titikLain ?? []), ...bantuan.petugas],
    tutup: data?.ruasTutup ?? [],
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [kunciRute]);

  useEffect(() => { localStorage.setItem("caldera:dusun", kodeDusun); }, [kodeDusun]);
  // Ambil peta jalan dan pustaka peta sejak awal supaya rute tetap bisa dibuka tanpa sinyal.
  useEffect(() => { void import("leaflet").catch(() => {}); void fetch("/rute/jalan.json").catch(() => {}); }, []);
  useEffect(() => {
    // Dibuka dari ketukan notifikasi: kabarnya dulu, perkenalan tidak menghalangi.
    const dariNotifikasi = new URLSearchParams(window.location.search).get("dari") === "notifikasi";
    setPrivasi(!dariNotifikasi && localStorage.getItem(KUNCI_KENALAN) !== "1");
  }, []);

  // Di dalam APK: menu bawah memilih bagian yang tampil (lihat data-b dan globals.css).
  const idKabar = data?.kabar?.kejadianId;
  const latihan = !!data?.kabar && data.kabar.status !== "ACTUAL";
  useEffect(() => {
    const app = aplikasi();
    if (!app) return;
    document.documentElement.dataset.app = "1";
    document.documentElement.dataset.tab ??= "kabar";
    if (idKabar && privasi === false) app.kabarBaru?.(idKabar, latihan);
  }, [idKabar, latihan, privasi]);

  const pratinjau = usePratinjau();
  const gantiDusun = () => (pratinjau ? window.location.assign("/mulai?pilih=1") : aplikasi()?.gantiDusun());

  const [layar, setLayar] = useState<string | null>(null);
  useEffect(() => {
    const k = data?.kabar;
    if (status !== "siap" || !k) return;
    if (localStorage.getItem(kunciLayar(k.kejadianId)) === "1" || localStorage.getItem(`caldera:baca:${k.kejadianId}:BACA`) === "1") return;
    setLayar(k.kejadianId);
  }, [data, status]);

  function tutupLayar(kejadianId: string) {
    localStorage.setItem(kunciLayar(kejadianId), "1"); // sekali per kabar di HP ini
    setLayar(null);
  }

  if (privasi) {
    return (
      <KenalanWarga
        kodeDusun={kodeDusun}
        selesai={() => {
          localStorage.setItem(KUNCI_KENALAN, "1");
          setPrivasi(false);
        }}
      />
    );
  }

  if (status === "memuat" || privasi === null) {
    return <main className="halaman"><LayarMemuat teks="Memuat kabar dusun" /></main>;
  }
  if (status === "tidak-ada") {
    return <main className="halaman"><p className="kartu" role="alert"><strong>Dusun tidak ditemukan.</strong> Minta tautan terbaru dari kepala dusun.</p></main>;
  }
  if (status === "galat" || !data) {
    return <main className="halaman"><p className="kartu" role="alert">Kabar belum bisa dimuat. Periksa sinyal, lalu buka lagi tautan ini.</p></main>;
  }

  const kabar = data.kabar;
  const adaPosko = data.titikKumpul.length + data.titikAmbil.length > 0;
  const adaRute = rute.tujuan.length > 0;
  const tampilRute = adaRute && (modeRute || !adaPosko);

  async function tekan(jenis: "BACA" | "DI_TITIK_KUMPUL") {
    setGalat(null);
    try {
      await catat(jenis);
      beritahu.sukses(jenis === "BACA" ? "Tercatat sudah dibaca" : "Tercatat di titik kumpul", `Atas nama ${akun?.nama ?? "kamu"} di absen dusun.`);
    } catch {
      setGalat("Belum tercatat. Periksa sinyal, lalu tekan lagi.");
    }
  }

  return (
    <>
      {kabar && layar === kabar.kejadianId && (
        <LayarPeringatan key={kabar.kejadianId} status={kabar.status} teksResmi={kabar.teksResmi} atribusi={data.atribusi} baca={() => catat("BACA")} tutup={() => tutupLayar(kabar.kejadianId)} />
      )}
      <Kepala lebar atas="Kabar Warga" judul={data.dusun.nama} kanan={
        <div className="kepala-desktop-saja" style={{ alignItems: "center", gap: 16 }}>
          <Link className="tautan-kecil" href="/mulai?pilih=1">Ganti dusun</Link>
          <Kenti pose={!kabar ? "tidur" : sudah.BACA ? "tanda-terima" : "toa"} ukuran={64} />
        </div>
      } />
      <main className="halaman-peran" data-warga="">
        <div className="kolom-utama">
          {disimpan && <div className="urut" data-b="kabar evakuasi tolong" style={{ order: 0 }}><PenandaLuring waktu={disimpan} /></div>}
          {!kabar ? (
            <div className="urut tengah" data-b="kabar" style={{ order: 2 }}>
              <Kenti pose="tidur" ukuran={150} alt="Kenti, maskot CALDERA, sedang tidur" />
              <h2>Belum ada kabar baru</h2>
              <p className="kecil" style={{ margin: 0 }}>Halaman ini akan menampilkan teks resmi PVMBG begitu ada kabar untuk dusun Anda.</p>
            </div>
          ) : (
            <div className="urut" data-b="kabar" style={{ order: 2 }}>
              <KotakTeksResmi teks={kabar.teksResmi} sha256={kabar.sha256} />
              <Atribusi atribusi={data.atribusi} />
            </div>
          )}

          <section id="jalan-evakuasi" className="urut jangkar" data-b="evakuasi" style={{ order: 3 }} aria-labelledby="judul-kumpul">
            <h2 id="judul-kumpul" className="judul-kolom">Titik kumpul dan posko</h2>
            {adaPosko && adaRute && (
              <div className="pilih-peta" role="group" aria-label="Tampilan peta">
                <button type="button" aria-pressed={!tampilRute} onClick={() => setModeRute(false)}><Ikon nama="peta" />Peta posko</button>
                <button type="button" aria-pressed={tampilRute} onClick={() => { setFokus(null); setModeRute(true); }}><Ikon nama="jalan" />Cari rute</button>
              </div>
            )}
            {tampilRute ? (
              <RuteEvakuasi judul="Jalan ke titik kumpul" tujuan={rute.tujuan} tutup={rute.tutup} />
            ) : adaPosko && (
              <PetaPosko fokus={fokus} titik={[...data.titikKumpul.map((t) => ({ nama: t.nama, lat: t.lat, lng: t.lng, jenis: "kumpul" as const })), ...data.titikAmbil.map((t) => ({ nama: t.nama, lat: t.lat, lng: t.lng, jenis: "ambil" as const }))]} />
            )}
            {data.titikKumpul.length === 0 ? (
              <Sapa pose="menunggu">Belum ada titik kumpul yang ditetapkan BPBD.</Sapa>
            ) : (
              data.titikKumpul.map((t) => (
                <article key={t.nama} className="kartu baris-ikon">
                  <span className="ubin"><Ikon nama="pin" ukuran={24} /></span>
                  <div>
                    <strong>{t.nama}</strong>
                    <button type="button" className="tautan tautan-kecil" onClick={() => lihat(t)}>Lihat di peta</button>
                  </div>
                </article>
              ))
            )}
          </section>

          <div className="urut" data-b="evakuasi" style={{ order: 5 }}><TitikAmbil titik={data.titikAmbil} onLihat={lihat} /></div>
        </div>

        <aside className="kolom-samping" aria-label="Status dan tindakan">
          <button type="button" className="urut tautan ganti-dusun" data-b="kabar" style={{ order: 98 }} onClick={gantiDusun}>Ganti dusun</button>

          {pratinjau && (
            <section className="urut kartu tumpuk" data-b="radar" style={{ order: 1 }}>
              <h2 className="judul-kolom" style={{ margin: 0 }}>Radar Bluetooth</h2>
              <span>Saling menemukan walau tanpa sinyal seluler. Bagian ini hanya ada di APK Android, karena peramban tidak bisa memancarkan Bluetooth.</span>
              <a className="tombol utama" href="/cari#pasang">Cara pasang aplikasi</a>
            </section>
          )}

          <nav className="urut aksi-cepat" style={{ order: 1 }} aria-label="Aksi cepat">
            <a href="#jalan-evakuasi" onClick={() => { setFokus(null); setModeRute(adaRute); }}><Ikon nama="pin" />{adaRute ? "Jalan evakuasi" : "Titik kumpul"}</a>
            <a href="#minta-tolong"><Ikon nama="lonceng" />Minta tolong</a>
          </nav>

          <div className="urut jangkar" data-b="tolong" style={{ order: 3 }}>
            <MintaTolong masuk={!!akun} demo={demo} darurat={bantuan.darurat} segarkan={bantuan.segarkan} />
          </div>

          {akun !== undefined && <DaftarAbsen kodeDusun={kodeDusun} akun={akun} demo={demo} onAkun={setAkun} />}

          {kabar && (
            <section className="urut kartu" data-b="kabar" style={{ order: 1 }} role="status">
              <div className="baris-ikon">
                <span className="ubin"><Ikon nama={sudah.BACA ? "centang" : "toa"} ukuran={24} /></span>
                <div>
                  <strong>{sudah.BACA ? "Sudah Anda baca" : "Ada kabar resmi baru"}</strong>
                  <span className="kecil">Masuk {jamWib(data.atribusi.waktuData)}</span>
                </div>
              </div>
              <ol className="jejak-tanda" aria-label="Langkah Anda">
                <li><StatusMark status={sudah.BACA ? "done" : "running"} size={22} strokeWidth={2.2} label="Baca teks resmi" fontSize={15} strike={false} /></li>
                <li><StatusMark status={sudah.DI_TITIK_KUMPUL ? "done" : sudah.BACA ? "running" : "pending"} size={22} strokeWidth={2.2} label="Sampai di titik kumpul" fontSize={15} strike={false} /></li>
              </ol>
            </section>
          )}

          {kabar && !(sudah.BACA && sudah.DI_TITIK_KUMPUL) && (
            <div className="urut urut-bilah" data-b="kabar" style={{ order: 99 }}>
              <div className="bilah-aksi">
                {galat && <p className="galat" role="alert">{galat}</p>}
                {!akun ? (
                  <TombolBesar ikon={<Ikon nama="orang" ukuran={22} />} disabled={status === "luring"} onClick={() => document.getElementById("daftar-absen")?.scrollIntoView({ behavior: "smooth", block: "start" })}>Daftar untuk melapor</TombolBesar>
                ) : !sudah.BACA ? (
                  <TombolBesar ikon={<Ikon nama="centang" ukuran={22} />} disabled={status === "luring"} onClick={() => tekan("BACA")}>Saya sudah baca</TombolBesar>
                ) : (
                  <TombolBesar ikon={<Ikon nama="pin" />} disabled={status === "luring"} onClick={() => tekan("DI_TITIK_KUMPUL")}>Saya sudah di titik kumpul</TombolBesar>
                )}
              </div>
            </div>
          )}

          {!sudah.DI_TITIK_KUMPUL && <KartuCari kodeDusun={kodeDusun} adaKabar={!!kabar} />}
          <KartuCuaca order={5} />

          <div className="urut panduan-desktop" style={{ order: 6 }}>
            <Link className="tombol kedua" href={`/w/${kodeDusun}/notifikasi`}><Ikon nama="lonceng" />Kabar &amp; notifikasi HP</Link>
            <a className="tombol kedua" href="/siaga">Siapkan tas siaga dan pelajari langkahnya</a>
            <PanduanTigaLangkah peran="warga" otomatis={!kabar} />
            <Link className="tautan-kecil hp-saja" href="/mulai?pilih=1" style={{ justifyContent: "center" }}>Ganti dusun</Link>
          </div>
        </aside>
      </main>
      {pratinjau && <MenuPratinjau />}
    </>
  );
}
