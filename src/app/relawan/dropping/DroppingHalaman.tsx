"use client";

import { useEffect, useState } from "react";
import { BannerSimulasi } from "@/components/BannerSimulasi";
import { PetaLeaflet } from "@/components/PetaLeaflet";
import { PilihKategoriBantuan, totalPaket, type IsiBantuan } from "@/components/PilihKategoriBantuan";
import { TombolBesar } from "@/components/TombolBesar";
import { ambil, GalatApi, PAKAI_MOCK } from "@/lib/api";
import { DroppingReq, DroppingRes, PetaDiamRes } from "@/lib/schema";

type Lokasi = { lat: number; lng: number; sumber: "GPS" | "PETA"; akurasi?: number };
const PUSAT = { lat: -8.16, lng: 112.92 };

/**
 * PASCA-04. Rute dilindungi login R2/R6 oleh middleware (T-17, Alifian).
 * Daftar dusun: sementara dari mock/peta-diam. Butuh endpoint daftar dusun untuk mode nyata (UBAH KONTRAK).
 */
export function DroppingHalaman() {
  const [lokasi, setLokasi] = useState<Lokasi | null>(null);
  const [pilihPeta, setPilihPeta] = useState(false);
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
      setPilihPeta(true);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (p) => setLokasi({ lat: p.coords.latitude, lng: p.coords.longitude, sumber: "GPS", akurasi: Math.round(p.coords.accuracy) }),
      () => {
        setPilihPeta(true);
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
    } catch (e) {
      setGalat(e instanceof GalatApi && e.status === 403 ? "Akun Anda tidak boleh mencatat bantuan." : "Belum tersimpan. Coba lagi.");
    } finally {
      setSedang(false);
    }
  }

  if (hasil) {
    return (
      <>
        <BannerSimulasi simulasi />
        <main className="halaman">
          <h1>Tersimpan</h1>
          <p className="kartu" role="status">Bantuan {hasil.total} paket sudah dicatat. Kepala dusun akan mengonfirmasi saat bantuan tiba.</p>
          <TombolBesar onClick={() => { setHasil(null); setIsi({}); setLokasi(null); }}>Catat bantuan lain</TombolBesar>
        </main>
      </>
    );
  }

  return (
    <>
      <BannerSimulasi simulasi />
      <main className="halaman">
        <h1>Catat bantuan</h1>
        <p className="kecil" style={{ margin: 0 }}>Tidak perlu nama warga. Hanya lokasi, jenis, dan jumlah paket.</p>

        <section className="kartu tumpuk">
          <strong>1. Lokasi</strong>
          <TombolBesar onClick={ambilGps} ikon="◎">Ambil lokasi saya</TombolBesar>
          {lokasi?.sumber === "GPS" && <p role="status" style={{ margin: 0 }}>Lokasi diambil (akurasi ±{lokasi.akurasi} m)</p>}
          {!pilihPeta && <TombolBesar varian="kedua" onClick={() => setPilihPeta(true)}>Pilih di peta</TombolBesar>}
          {pilihPeta && (
            <PetaLeaflet pusat={lokasi ?? PUSAT} titik={lokasi} onPilih={(t) => setLokasi({ ...t, sumber: "PETA" })} />
          )}
          {lokasi?.sumber === "PETA" && <p role="status" style={{ margin: 0 }}>Titik dipilih di peta</p>}
        </section>

        <section className="tumpuk">
          <strong>2. Isi bantuan</strong>
          <PilihKategoriBantuan nilai={isi} onUbah={setIsi} />
        </section>

        <section className="kartu tumpuk">
          <label htmlFor="dusun"><strong>3. Dusun tujuan</strong></label>
          <select id="dusun" value={dusun} onChange={(e) => setDusun(e.target.value)} style={{ minHeight: 56, fontSize: 18, borderRadius: 8, border: "2px solid #111827", padding: "0 8px" }}>
            <option value="">Pilih dusun</option>
            {daftar.map((d) => (
              <option key={d.kode} value={d.kode}>{d.nama}</option>
            ))}
          </select>
        </section>

        {galat && <p className="galat" role="alert">{galat}</p>}
        <TombolBesar onClick={simpan} disabled={sedang} ikon="✓">{sedang ? "Menyimpan…" : "Simpan bantuan"}</TombolBesar>
        {PAKAI_MOCK && <p className="kecil">Mode contoh: data tidak dikirim ke server.</p>}
      </main>
    </>
  );
}
