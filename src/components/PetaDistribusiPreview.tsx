"use client";

import { useEffect, useRef, useState } from "react";
import type { FeatureCollection } from "geojson";
import "leaflet/dist/leaflet.css";
import { pasangLapisan } from "@/lib/lapisanPeta";
import { Ikon } from "@/components/Ikon";
import { RincianTitik } from "@/components/RincianTitik";
import { teksKrbTitik, type KrbTitik } from "@/lib/krb";
import { tanggalJamWib } from "@/lib/waktu";
import RubberSegment from "@/components/rb/RubberSegment";

type Site = { titik_id: string; name: string; paket: number; poi_lat: number; poi_lng: number; krb: KrbTitik | null };
const krbLengkap = (k: KrbTitik | null) => teksKrbTitik(k) + (k ? ` · diperiksa ${tanggalJamWib(k.diperiksaPada)}` : "");
type Model = { versi: string; label: string; skenario: string; totalPaket: number; thresholdMinutes: number;
  opsi: { option: string; served_weight: number; unserved_weight: number; reachable_weight: number; sites: Site[] };
  konteks: { kode: string; status: string; tanggalAsliData: string | null; reviewSumber: string } | null;
  layer: { batas: FeatureCollection; jalan: FeatureCollection; jangkauan: FeatureCollection; grid: FeatureCollection; gangguan: FeatureCollection } };
const band = (n: unknown) => n === 10 ? "#5a3318" : n === 20 ? "#b0713f" : "#e3b887";
const angka = (n: number) => n.toLocaleString("id-ID", { maximumFractionDigits: 2 });

function Peta({ d, showGrid, onPilih }: { d: Model; showGrid: boolean; onPilih: (p: Site) => void }) {
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let active = true;
    let m: import("leaflet").Map | undefined;
    void (async () => {
      const L = (await import("leaflet")).default;
      if (!active || !el.current) return;
      m = L.map(el.current).setView([-8.185, 113.035], 13);
      void pasangLapisan(L, m);
      L.geoJSON(d.layer.jalan, { style: { color: "#a8a096", weight: 1, opacity: 0.6 }, interactive: false }).addTo(m);
      const batas = L.geoJSON(d.layer.batas, { style: { color: "#3D2B1F", weight: 2, fill: false }, interactive: false }).addTo(m);
      if (showGrid) L.geoJSON(d.layer.grid, { style: (f) => {
        const v = Number(f?.properties?.persen_bangunan_terjangkau ?? 0);
        return { color: "#8c7660", weight: 0.3, fillColor: v === 0 ? "#57534e" : "#8a5a2b", fillOpacity: v === 0 ? 0.35 : 0.12 + 0.48 * v / 100 };
      }, onEachFeature: (f, layer) => {
        const p = document.createElement("p");
        p.textContent = `Bangunan terjangkau: ${f.properties?.bangunan_terjangkau}/${f.properties?.bangunan} (${angka(Number(f.properties?.persen_bangunan_terjangkau))}%)`;
        layer.bindPopup(p);
      } }).addTo(m);
      for (const t of [30, 20, 10]) L.geoJSON(d.layer.jangkauan, {
        filter: (f) => f.properties?.band_max_min === t, style: { color: band(t), weight: 4, opacity: 0.85 }, interactive: false,
      }).addTo(m);
      L.geoJSON(d.layer.gangguan, { style: { color: "#292524", weight: 5, dashArray: "6 5" }, interactive: false }).addTo(m);
      for (const p of d.opsi.sites) {
        const icon = L.divIcon({ className: "caldera-preview-drop", html: '<span aria-hidden="true" style="display:grid;place-items:center;width:34px;height:34px;border:2px solid white;border-radius:9px;background:#3D2B1F;color:white;box-shadow:0 0 0 5px #8a664933;font-size:20px"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10"/></svg></span>', iconSize: [34,34], iconAnchor: [17,17] });
        L.marker([p.poi_lat, p.poi_lng], { icon, title: p.name || p.titik_id }).on("click", () => onPilih(p)).addTo(m);
      }
      if (batas.getBounds().isValid()) m.fitBounds(batas.getBounds(), { padding: [12,12] });
    })().catch(() => { if (active && el.current) el.current.setAttribute("aria-label", "Peta gagal dimuat; gunakan daftar lokasi di bawah."); });
    return () => { active = false; m?.remove(); };
  }, [d, showGrid, onPilih]);
  return <div><div ref={el} className="peta" style={{ height: 430, width: "100%" }} role="region" aria-label="Peta usulan distribusi bantuan" /></div>;
}

/** Additive preview; does not write approval or actual dropping. */
export function PetaDistribusiPreview() {
  const [s, setS] = useState("S2");
  const [o, setO] = useState("C");
  const [grid, setGrid] = useState(false);
  const [data, setData] = useState<Model | null>(null);
  const [error, setError] = useState("");
  const [rinci, setRinci] = useState<Site | null>(null);
  useEffect(() => {
    const c = new AbortController();
    setData(null); setError("");
    void fetch(`/api/opsi-titik/preview?skenario=${s}&opsi=${o}`, { signal: c.signal, credentials: "same-origin", cache: "no-store" })
      .then(async (r) => { if (!r.ok) throw Error("Tidak dapat memuat preview"); return await r.json() as Model; })
      .then((d) => { if (!c.signal.aborted) setData(d); })
      .catch(() => { if (!c.signal.aborted) setError("Preview gagal dimuat. Tidak ada rencana yang disetujui."); });
    return () => c.abort();
  }, [s,o]);
  const d = data?.skenario === s && data.opsi.option === o ? data : null;
  return <section id="preview-05d" className="kartu tumpuk" aria-labelledby="judul-05d">
    <h2 id="judul-05d">Peta jangkauan titik bantuan</h2>
    <p className="catatan">Draf untuk ditinjau petugas. Tidak menyatakan lokasi atau jalan bebas bahaya.</p>
    <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
      <RubberSegment aria-label="Jalan putus (latihan)" items={[{ value: "S0", label: "Tanpa jalan putus" }, { value: "S1", label: "Satu putus" }, { value: "S2", label: "Dua putus" }]} value={s} onChange={setS} trackColor="#efe4d2" thumbColor="#3d2b1f" textColor="#5f5047" activeTextColor="#fbf1e1" />
      <RubberSegment aria-label="Opsi titik" items={["A", "B", "C"].map((x) => ({ value: x, label: `Opsi ${x}` }))} value={o} onChange={setO} equalSlots trackColor="#efe4d2" thumbColor="#3d2b1f" textColor="#5f5047" activeTextColor="#fbf1e1" />
      <label className="tautan-kecil"><input type="checkbox" checked={grid} onChange={e => setGrid(e.target.checked)} /> Grid permukiman</label>
    </div>
    {error ? <p role="alert">{error}</p> : !d ? <p role="status">Memuat preview…</p> : <>
      <p className="kecil">{d.konteks ? `Kejadian terakhir ${d.konteks.kode} (${d.konteks.status}); ${d.konteks.tanggalAsliData ?? "tanggal sumber belum tersedia"}. ${d.konteks.reviewSumber === "REPLAY_PERLU_TINJAU_PETUGAS" ? "Replay perlu peninjauan petugas." : "Sumber perlu verifikasi."}` : "Belum ada kejadian; preview analisis mandiri."} Bukan rencana yang telah disetujui.</p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 20 }}><strong>{angka(d.opsi.served_weight / d.totalPaket * 100)}% perkiraan kebutuhan terlayani</strong><span>{angka(d.opsi.unserved_weight)} rumah (perkiraan) belum terlayani</span><span>{d.totalPaket} paket gabungan latihan</span></div>
      <Peta d={d} showGrid={grid} onPilih={setRinci} />
      <div style={{ display: "flex", flexWrap: "wrap", gap: 14 }}>
        {[10,20,30].map(t => <span key={t} style={{ borderBottom: `4px solid ${band(t)}` }}>{t === 10 ? "0–10" : t === 20 ? ">10–20" : ">20–30"} menit</span>)}
        <span><Ikon nama="kotak" ukuran={16} /> Usulan titik</span><span>Garis hitam putus-putus: gangguan latihan</span>{grid && <span>Grid 100 m: coklat makin pekat = makin banyak bangunan terjangkau; abu gelap = 0%</span>}
      </div>
      <ul className="titik-baris">
        {d.opsi.sites.map((p) => (
          <li key={p.titik_id}>
            <button type="button" onClick={() => setRinci(p)}>
              <span className="titik-ikon"><Ikon nama="kotak" ukuran={20} /></span>
              <span className="titik-nama">{p.name || p.titik_id}</span>
              <b>{p.paket} paket</b>
              <i aria-hidden="true"><em style={{ width: `${(p.paket / Math.max(1, ...d.opsi.sites.map((x) => x.paket))) * 100}%` }} /></i>
              <small>{p.krb ? p.krb.label || "Tidak ada data zona. Bukan berarti aman." : "Zona belum berhasil diperiksa."}</small>
            </button>
          </li>
        ))}
      </ul>
      <details className="lipat">
        <summary>Cara menghitung dan sumber data</summary>
        <p className="kecil">Waktu perjalanan satu arah menuju fasilitas melalui jaringan jalan, dengan estimasi kemiringan. Bukan radius lingkaran. Grid menunjukkan jangkauan, bukan jumlah bantuan yang benar-benar diterima. Dihitung dengan cara berbeda dari perbandingan opsi di atas, jadi angkanya tidak sama.</p>
        <p className="kecil">Zona KRB titik diambil dari MAGMA Indonesia, PVMBG (Geohazard Location Awareness). Zona di titik fasilitas tidak menilai jalan menuju ke sana.</p>
        <p className="kecil">Sumber: © OpenStreetMap contributors (ODbL); Google Open Buildings V3 dan GEM-15 v1.1 (CC BY 4.0; This dataset is produced by Google); BIG.</p>
      </details>
    </>}
    {rinci && <RincianTitik di={{ lat: rinci.poi_lat, lng: rinci.poi_lng }} nama={rinci.name || rinci.titik_id} paket={rinci.paket} semua={(d?.opsi.sites ?? []).map((t) => ({ nama: t.name || t.titik_id, paket: t.paket }))} onTutup={() => setRinci(null)} baris={[["Zona rawan (MAGMA)", krbLengkap(rinci.krb).replace("Zona KRB (MAGMA): ", "")], ["Belum diverifikasi", "Kelayakan, kategori bantuan, dan jadwal"]]} />}
  </section>;
}
