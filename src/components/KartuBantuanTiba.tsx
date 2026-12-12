"use client";

import { useState } from "react";
import { ambil } from "@/lib/api";
import { KonfirmasiReq, KonfirmasiRes, type KategoriBantuanKode } from "@/lib/schema";
import { ChipKategori } from "./ChipKategori";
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
    <article className="kartu tumpuk" aria-label={`Bantuan di ${dropping.nama}`}>
      <strong>{dropping.tiba || teks ? "Bantuan sudah dikonfirmasi" : "Bantuan menunggu konfirmasi"}</strong>
      <span>{dropping.nama} · {dropping.totalPaket} paket</span>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {dropping.isi.map((i) => <ChipKategori key={i.kategori} kode={i.kategori} jumlah={i.jumlahPaket} />)}
      </div>

      {teks ? (
        <>
          <p role="status" style={{ margin: 0 }}><strong>Tersimpan.</strong> Titik ini sekarang terlihat warga.</p>
          <TombolBagikanWa teks={teks} />
        </>
      ) : dropping.tiba ? null : !buka ? (
        <TombolBesar onClick={() => setBuka(true)} ikon="✓">Bantuan sudah tiba</TombolBesar>
      ) : (
        <div className="tumpuk">
          <label className="tumpuk">Tanggal ambil
            <input type="date" value={tanggal} onChange={(e) => setTanggal(e.target.value)} style={{ minHeight: 56, fontSize: 18, padding: "0 8px", borderRadius: 8, border: "2px solid #111827" }} />
          </label>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <label className="tumpuk">Jam mulai
              <input type="time" value={mulai} onChange={(e) => setMulai(e.target.value)} style={{ minHeight: 56, fontSize: 18, padding: "0 8px", borderRadius: 8, border: "2px solid #111827" }} />
            </label>
            <label className="tumpuk">Jam selesai
              <input type="time" value={selesai} onChange={(e) => setSelesai(e.target.value)} style={{ minHeight: 56, fontSize: 18, padding: "0 8px", borderRadius: 8, border: "2px solid #111827" }} />
            </label>
          </div>
          {galat && <p className="galat" role="alert">{galat}</p>}
          <TombolBesar onClick={simpan} disabled={sedang} ikon="✓">{sedang ? "Menyimpan…" : "Simpan jadwal ambil"}</TombolBesar>
        </div>
      )}
    </article>
  );
}
