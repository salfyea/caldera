"use client";

import { useEffect, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";
import { BannerSimulasi } from "@/components/BannerSimulasi";
import { Dasbor } from "@/components/Dasbor";
import { TombolBesar } from "@/components/TombolBesar";
import { kirim, useData } from "@/lib/useData";
import { jamWib } from "@/lib/waktu";

type Geo = { semuaRuas: { id: string; geometry: { coordinates: [number, number][] } }[]; features: { geometry: { coordinates: [number, number][] }; properties: { id: string; status: string; sumber: string; waktu: string } }[] };

/** PASCA-01. Ruas tutup = garis putus-putus abu tua + label sumber (bukan merah). */
export default function Page() {
  const { data, muat } = useData<Geo>("/api/ruas");
  const el = useRef<HTMLDivElement>(null);
  const [pilih, setPilih] = useState<string | null>(null);
  const [status, setStatus] = useState<"TUTUP" | "BUKA">("TUTUP");
  const [sumber, setSumber] = useState("");
  const [waktu, setWaktu] = useState("");
  const [catatan, setCatatan] = useState("");
  const [pesan, setPesan] = useState<string | null>(null);
  const pilihRef = useRef(setPilih);
  pilihRef.current = setPilih;

  useEffect(() => {
    if (!data || !el.current) return;
    let hidup = true;
    let m: import("leaflet").Map | null = null;
    (async () => {
      const L = (await import("leaflet")).default;
      if (!hidup || !el.current) return;
      m = L.map(el.current).setView([-8.2, 112.95], 11);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap contributors" }).addTo(m);
      const tutup = new Map(data.features.map((f) => [f.properties.id, f.properties]));
      const semua: [number, number][] = [];
      for (const r of data.semuaRuas) {
        const ll = r.geometry.coordinates.map(([lng, lat]) => [lat, lng] as [number, number]);
        semua.push(...ll);
        const p = tutup.get(r.id);
        const garis = L.polyline(ll, p?.status === "TUTUP" ? { color: "#1F2937", weight: 6, dashArray: "10 8" } : { color: "#6B7280", weight: 4 }).addTo(m);
        garis.on("click", () => pilihRef.current(r.id));
        if (p) garis.bindTooltip(`${p.status === "TUTUP" ? "Ditutup" : "Dibuka"} menurut ${p.sumber}, ${jamWib(p.waktu)} · SIMULASI`, { sticky: true });
        else garis.bindTooltip(r.id, { sticky: true });
      }
      if (semua.length) m.fitBounds(semua, { padding: [30, 30] });
    })();
    return () => { hidup = false; m?.remove(); };
  }, [data]);

  async function simpan(e: React.FormEvent) {
    e.preventDefault();
    setPesan(null);
    try {
      await kirim("/api/ruas", { ruasId: pilih, status, sumber, waktu: new Date(waktu).toISOString(), ...(catatan ? { catatan } : {}) });
      setPesan("Tersimpan dan tercatat di log audit.");
      setPilih(null);
      muat();
    } catch (er) {
      setPesan(er instanceof Error ? er.message : "Gagal");
    }
  }
  const input = { minHeight: 48, fontSize: 16, padding: "0 12px", borderRadius: 8, border: "2px solid #111827", width: "100%" } as const;

  return (
    <Dasbor judul="Status ruas jalan">
      <BannerSimulasi simulasi />
      <p className="kecil" style={{ margin: 0 }}>Status jalan selalu diisi petugas dengan sumbernya. CALDERA tidak menutup ruas dari data gunung.</p>
      <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit,minmax(340px,1fr))" }}>
        <div ref={el} style={{ height: 460, borderRadius: 12, border: "1px solid #d1d5db" }} role="application" aria-label="Peta ruas jalan, klik ruas untuk mengubah statusnya" />
        <form onSubmit={simpan} className="kartu tumpuk">
          <strong>{pilih ? `Ruas dipilih: ${pilih}` : "Klik ruas di peta"}</strong>
          <label className="tumpuk">Status<select value={status} onChange={(e) => setStatus(e.target.value as "TUTUP" | "BUKA")} style={input}><option value="TUTUP">Tutup</option><option value="BUKA">Buka</option></select></label>
          <label className="tumpuk">Sumber (wajib)<input required minLength={3} maxLength={100} value={sumber} onChange={(e) => setSumber(e.target.value)} style={input} /></label>
          <label className="tumpuk">Waktu (wajib)<input required type="datetime-local" value={waktu} onChange={(e) => setWaktu(e.target.value)} style={input} /></label>
          <label className="tumpuk">Catatan<input maxLength={200} value={catatan} onChange={(e) => setCatatan(e.target.value)} style={input} /></label>
          {pesan && <p className="kartu" role="status">{pesan}</p>}
          <TombolBesar type="submit" disabled={!pilih}>Simpan status ruas</TombolBesar>
        </form>
      </div>
    </Dasbor>
  );
}
