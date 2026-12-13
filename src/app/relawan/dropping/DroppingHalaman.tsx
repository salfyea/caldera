"use client";

import StatusMark from "@/components/rb/StatusMark";
import { beritahu } from "@/lib/beritahu";
import { useData } from "@/lib/useData";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Ikon } from "@/components/Ikon";
import { Kenti, Kepala } from "@/components/Merek";
import { PetaLeaflet } from "@/components/PetaLeaflet";
import { PilihKategoriBantuan, totalPaket, type IsiBantuan } from "@/components/PilihKategoriBantuan";
import { TombolBesar } from "@/components/TombolBesar";
import { ambil, GalatApi, PAKAI_MOCK } from "@/lib/api";
import { DroppingReq, DroppingRes, PetaDiamRes } from "@/lib/schema";

type Lokasi = { lat: number; lng: number; sumber: "GPS" | "PETA"; akurasi?: number };
const PUSAT = { lat: -8.16, lng: 112.92 };

/**
 * PASCA-04. Rute dilindungi login R2/R3/R6 oleh middleware.
 * Daftar dusun: sementara dari mock/peta-diam. Butuh endpoint daftar dusun untuk mode nyata (UBAH KONTRAK).
 */
export function DroppingHalaman() {
  const { data: saya } = useData<{ peran: string }>("/api/auth/saya");
  const [lokasi, setLokasi] = useState<Lokasi | null>(null);
  const [isi, setIsi] = useState<IsiBantuan>({});
  const [dusun, setDusun] = useState("");
  const [daftar, setDaftar] = useState<{ kode: string; nama: string }[]>([]);
  const [galat, setGalat] = useState<string | null>(null);
  const [sedang, setSedang] = useState(false);
  const [hasil, setHasil] = useState<{ id: string; total: number } | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const p = await ambil("/api/peta-diam/aktif", PetaDiamRes, async () => (await import("@/mocks/peta-diam.json")).default);
        setDaftar(p.features.map((f) => ({ kode: f.properties.kode, nama: f.properties.nama })));
      } catch {
        setDaftar([]);
      }
    })();
  }, []);

  function ambilGps() {
    setGalat(null);
    if (!("geolocation" in navigator)) {
      setGalat("HP ini tidak mendukung lokasi. Ketuk peta untuk memilih titik.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (p) => setLokasi({ lat: p.coords.latitude, lng: p.coords.longitude, sumber: "GPS", akurasi: Math.round(p.coords.accuracy) }),
      () => {
        setGalat("Lokasi tidak bisa diambil. Ketuk peta untuk memilih titik.");
      },
      { enableHighAccuracy: true, timeout: 15000 },
    );
  }

  async function simpan() {
    setGalat(null);
    if (!lokasi) return setGalat("Pilih lokasi dulu.");
    const req = {
      lat: lokasi.lat,
      lng: lokasi.lng,
      sumberLokasi: lokasi.sumber,
      dusunTujuan: dusun,
      isi: Object.entries(isi).map(([kategori, v]) => ({
        kategori,
        jumlahPaket: v!.jumlah,
        ...(kategori === "LAINNYA" ? { keterangan: v!.keterangan.trim() } : {}),
      })),
    };
    const cek = DroppingReq.safeParse(req);
    if (!dusun) return setGalat("Pilih dusun tujuan.");
    if (!cek.success) {
      const m = cek.error.issues[0];
      return setGalat(
        req.isi.length === 0
          ? "Pilih minimal satu jenis bantuan."
          : m.message === "keterangan wajib"
            ? "Isi keterangan untuk kategori Lainnya."
            : "Periksa lagi isian Anda.",
      );
    }
    setSedang(true);
    try {
      const r = await ambil("/api/dropping", DroppingRes, async () => ({ id: "dr_mock", totalPaket: totalPaket(isi) }), {
        method: "POST",
        body: JSON.stringify(cek.data),
      });
      setHasil({ id: r.id, total: r.totalPaket });
      beritahu.sukses("Bantuan tercatat", `${r.totalPaket} paket menunggu konfirmasi petugas desa.`);
    } catch (e) {
      setGalat(e instanceof GalatApi && e.status === 403 ? "Akun Anda tidak boleh mencatat bantuan." : "Belum tersimpan. Coba lagi.");
    } finally {
      setSedang(false);
    }
  }

  // Relawan hanya punya halaman ini; peran lain perlu jalan pulang ke dasbornya.
  const kembali = saya?.peran === "R3" ? <Link className="tautan-kecil" href="/desa">← Dasbor desa</Link>
    : saya?.peran === "R2" ? <Link className="tautan-kecil" href="/bpbd">← Peta Diam</Link> : null;

  if (hasil) {
    return (
      <>
        <Kepala atas="Bantuan" judul="Tersimpan" />
        <main className="halaman tengah">
          <Kenti pose="bantuan" ukuran={180} className="naik-anim" />
          <p className="kartu baris-ikon" role="status"><StatusMark status="done" size={28} strokeWidth={2.4} /><span>Bantuan {hasil.total} paket sudah dicatat. Petugas desa akan mengonfirmasi saat bantuan tiba.</span></p>
          <TombolBesar onClick={() => { setHasil(null); setIsi({}); setLokasi(null); }}>Catat bantuan lain</TombolBesar>
          {kembali}
        </main>
      </>
    );
  }

  return (
    <>
      <Kepala lebar atas="Bantuan" judul="Catat bantuan" kanan={<Kenti pose="bantuan" ukuran={72} />} />
      <main className="halaman-peran">
        <div className="kolom-utama">
        <div className="urut">
        {kembali}
        <p className="kecil" style={{ margin: 0 }}>Tidak perlu nama warga. Hanya lokasi, jenis, dan jumlah paket.</p>
        </div>

        <section className="urut kartu">
          <strong>1. Lokasi</strong>
          <TombolBesar onClick={ambilGps} ikon={<Ikon nama="pin" />}>Ambil lokasi saya</TombolBesar>
          {lokasi?.sumber === "GPS" && <p role="status" style={{ margin: 0 }}>Lokasi diambil (akurasi ±{lokasi.akurasi} m)</p>}
          <p className="kecil" style={{ margin: 0 }}>Atau ketuk peta untuk menandai titiknya.</p>
          <PetaLeaflet pusat={PUSAT} titik={lokasi} onPilih={(t) => setLokasi({ ...t, sumber: "PETA" })} tinggi={320} />
          {lokasi?.sumber === "PETA" && <p role="status" style={{ margin: 0 }}>Titik dipilih di peta</p>}
        </section>
        </div>

        <div className="kolom-samping">
        <section className="urut">
          <strong>2. Isi bantuan</strong>
          <PilihKategoriBantuan nilai={isi} onUbah={setIsi} />
        </section>

        <section className="urut kartu">
          <label htmlFor="dusun"><strong>3. Dusun tujuan</strong></label>
          <select id="dusun" value={dusun} onChange={(e) => setDusun(e.target.value)} className="isian">
            <option value="">Pilih dusun</option>
            {daftar.map((d) => (
              <option key={d.kode} value={d.kode}>{d.nama}</option>
            ))}
          </select>
        </section>

        <div className="urut urut-bilah">
        {galat && <p className="galat" role="alert">{galat}</p>}
        <TombolBesar onClick={simpan} disabled={sedang} ikon={<Ikon nama="centang" ukuran={24} />}>{sedang ? "Menyimpan…" : "Simpan bantuan"}</TombolBesar>
        </div>
        {PAKAI_MOCK && <p className="kecil">Mode contoh: data tidak dikirim ke server.</p>}
        </div>
      </main>
    </>
  );
}
