"use client";

import { useState } from "react";
import { ambil } from "@/lib/api";
import { KonfirmasiReq, KonfirmasiRes, type KategoriBantuanKode } from "@/lib/schema";
import { ChipKategori } from "./ChipKategori";
import { Ikon } from "./Ikon";
import { Kenti } from "./Merek";
import { TombolBagikanWa } from "./TombolBagikanWa";
import { TombolBesar } from "./TombolBesar";

export type DroppingKartu = {
  id: string;
  nama: string;
  totalPaket: number;
  isi: { kategori: KategoriBantuanKode; jumlahPaket: number }[];
  tiba: boolean;
};

const HARI = new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "short", timeZone: "Asia/Jakarta" });
const rapi = (s: string) => s.replace(":", ".");

/** "Senin 14 Des, 09.00-12.00 WIB" dari tanggal + jam mulai + jam selesai. */
export function susunJadwal(tanggal: string, mulai: string, selesai: string): string {
  const d = new Date(`${tanggal}T12:00:00+07:00`);
  const hari = HARI.format(d).replace(/^(\S+),?\s/, "$1 ").replace(/\.$/, "");
  return `${hari}, ${rapi(mulai)}-${rapi(selesai)} WIB`;
}

/**
 * PASCA-05. Sebelum konfirmasi titik TIDAK terlihat warga. Setelah tersimpan baru muncul Bagikan WA.
 * `endpoint`: R4 -> /api/kades/{token}/dropping/{id}/konfirmasi, R3 -> /api/dropping/{id}/konfirmasi.
 */
export function KartuBantuanTiba({ dropping, endpoint }: { dropping: DroppingKartu; endpoint: string }) {
  const [buka, setBuka] = useState(false);
  const [tanggal, setTanggal] = useState("");
  const [mulai, setMulai] = useState("09:00");
  const [selesai, setSelesai] = useState("12:00");
  const [galat, setGalat] = useState<string | null>(null);
  const [sedang, setSedang] = useState(false);
  const [teks, setTeks] = useState<string | null>(null);

  async function simpan() {
    setGalat(null);
    if (!tanggal) return setGalat("Pilih tanggal ambil.");
    if (selesai <= mulai) return setGalat("Jam selesai harus setelah jam mulai.");
    const jadwalAmbil = susunJadwal(tanggal, mulai, selesai);
    const cek = KonfirmasiReq.safeParse({ tiba: true, jadwalAmbil });
    if (!cek.success) return setGalat("Periksa lagi jadwalnya.");
    setSedang(true);
    try {
      const r = await ambil(endpoint, KonfirmasiRes, async () => ({
        ok: true,
        teksBagikanWa: `[CALDERA] Titik ambil yang dikonfirmasi petugas desa: ${dropping.nama}, ${jadwalAmbil}.`,
      }), { method: "POST", body: JSON.stringify(cek.data) });
      setTeks(r.teksBagikanWa);
    } catch {
      setGalat("Belum tersimpan. Periksa sinyal, lalu tekan lagi.");
    } finally {
      setSedang(false);
    }
  }

  return (
    <article className="tiket" aria-label={`Bantuan di ${dropping.nama}`}>
      <div className="tiket-isi">
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <div style={{ flex: 1, display: "grid", gap: 2 }}>
            <p className="label">Bantuan</p>
            <b style={{ fontSize: 18, lineHeight: 1.25 }}>{dropping.tiba || teks ? "Bantuan sudah dikonfirmasi" : "Bantuan menunggu konfirmasi"}</b>
            <span className="bantu">{dropping.nama} · {dropping.totalPaket} paket</span>
          </div>
          <Kenti pose="bantuan" ukuran={64} />
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {dropping.isi.map((i) => <ChipKategori key={i.kategori} kode={i.kategori} jumlah={i.jumlahPaket} />)}
        </div>
      </div>
      <div className="tiket-sobek" aria-hidden="true" />
      <div className="tiket-isi">
        {teks ? (
          <>
            <p role="status" style={{ margin: 0 }}><strong>Tersimpan.</strong> Titik ini sekarang terlihat warga.</p>
            <TombolBagikanWa teks={teks} />
          </>
        ) : dropping.tiba ? (
          <span className="bantu">Titik ini sudah terlihat warga.</span>
        ) : !buka ? (
          <>
            <span className="bantu">Kalau barangnya sudah benar-benar sampai, tekan tombol di bawah. Sebelum itu, warga belum melihat titik ini.</span>
            <TombolBesar onClick={() => setBuka(true)} ikon={<Ikon nama="centang" ukuran={24} />}>Bantuan sudah tiba</TombolBesar>
          </>
        ) : (
          <div className="tumpuk">
            <label className="tumpuk">Tanggal ambil
              <input type="date" className="isian" value={tanggal} onChange={(e) => setTanggal(e.target.value)} />
            </label>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <label className="tumpuk">Jam mulai
                <input type="time" className="isian" value={mulai} onChange={(e) => setMulai(e.target.value)} />
              </label>
              <label className="tumpuk">Jam selesai
                <input type="time" className="isian" value={selesai} onChange={(e) => setSelesai(e.target.value)} />
              </label>
            </div>
            {galat && <p className="galat" role="alert">{galat}</p>}
            <TombolBesar onClick={simpan} disabled={sedang} ikon={<Ikon nama="centang" ukuran={24} />}>{sedang ? "Menyimpan…" : "Simpan jadwal ambil"}</TombolBesar>
          </div>
        )}
      </div>
    </article>
  );
}
