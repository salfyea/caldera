"use client";

import { useEffect, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";
import { Dasbor } from "@/components/Dasbor";
import { RincianRuas, type IsiRuas } from "@/components/RincianRuas";
import { TombolBesar } from "@/components/TombolBesar";
import { kirim, useData } from "@/lib/useData";
import { beritahu } from "@/lib/beritahu";
import RubberSegment from "@/components/rb/RubberSegment";
import { jamWib } from "@/lib/waktu";

type Geo = { semuaRuas: { id: string; properties?: { nama?: string }; geometry: { coordinates: [number, number][] } }[]; features: { geometry: { coordinates: [number, number][] }; properties: IsiRuas & { id: string } }[] };

/** PASCA-01. Ruas tutup = garis putus-putus abu tua + label sumber (bukan merah). */
export default function Page() {
  const { data, muat } = useData<Geo>("/api/ruas");
  const el = useRef<HTMLDivElement>(null);
  const [pilih, setPilih] = useState<string | null>(null);
  const [status, setStatus] = useState<"TUTUP" | "BUKA">("TUTUP");
  const [sumber, setSumber] = useState("");
  const [waktu, setWaktu] = useState("");
  const [catatan, setCatatan] = useState("");
  const [rinci, setRinci] = useState<string | null>(null);
  const terbuka = data?.semuaRuas.find((r) => r.id === rinci);
  const namaRuas = (r: Geo["semuaRuas"][number]) => (r.properties?.nama ?? r.id).replace(/\s*\(geometri OpenStreetMap\)/i, "");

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
        const garis = L.polyline(ll, p?.status === "TUTUP" ? { color: "#2A211C", weight: 6, dashArray: "10 8" } : { color: "#8C7660", weight: 4 }).addTo(m);
        garis.on("click", () => setRinci(r.id));
        if (p) garis.bindTooltip(`${p.status === "TUTUP" ? "Ditutup" : "Dibuka"} menurut ${p.sumber}, ${jamWib(p.waktu)} · data contoh`, { sticky: true });
        else garis.bindTooltip(r.properties?.nama ?? r.id, { sticky: true });
      }
      if (semua.length) m.fitBounds(semua, { padding: [30, 30], maxZoom: 16 });
    })();
    return () => { hidup = false; m?.remove(); };
  }, [data]);

  async function simpan(e: React.FormEvent) {
    e.preventDefault();
    try {
      await kirim("/api/ruas", { ruasId: pilih, status, sumber, waktu: new Date(waktu).toISOString(), ...(catatan ? { catatan } : {}) });
      beritahu.sukses("Status ruas tersimpan", "Tercatat di log audit.");
      setPilih(null);
      muat();
    } catch (er) {
      beritahu.galat("Status ruas belum tersimpan", er);
    }
  }
    return (
    <Dasbor judul="Status ruas jalan" pose="waspada" sapa="Pilih ruas, isi statusnya, dan tulis dari siapa kabarnya.">
      <p className="kecil" style={{ margin: 0 }}>Status jalan selalu diisi petugas dengan sumbernya. CALDERA tidak menutup ruas dari data gunung.</p>
      <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit,minmax(340px,1fr))" }}>
        <div ref={el} className="peta" style={{ height: 460 }} role="application" aria-label="Peta ruas jalan, klik ruas untuk melihat rinciannya" />
        <form onSubmit={simpan} className="kartu tumpuk">
          <strong>Pilih ruas</strong>
          <div className="tumpuk" style={{ gap: 8 }}>
            {data?.semuaRuas.map((r) => {
              const s = data.features.find((f) => f.properties.id === r.id)?.properties.status;
              return (
                <button key={r.id} type="button" className={`tombol ${pilih === r.id ? "utama" : "kedua"}`} style={{ justifyContent: "space-between", fontSize: 14, textAlign: "left" }} aria-pressed={pilih === r.id} onClick={() => setPilih(r.id)}>
                  <span>{namaRuas(r)}</span>
                  <span className="kecil" style={{ color: "inherit" }}>{s === "TUTUP" ? "Ditutup" : s === "BUKA" ? "Dibuka" : "Belum diisi"}</span>
                </button>
              );
            })}
          </div>
          <div className="tumpuk"><span id="label-status">Status</span>
            <RubberSegment aria-label="Status ruas" items={[{ value: "TUTUP", label: "Tutup" }, { value: "BUKA", label: "Buka" }]} value={status} onChange={(v) => setStatus(v as "TUTUP" | "BUKA")} size="lg" equalSlots trackColor="#efe4d2" thumbColor="#3d2b1f" textColor="#5f5047" activeTextColor="#fbf1e1" />
          </div>
          <label className="tumpuk">Sumber (wajib)<input required minLength={3} maxLength={100} value={sumber} onChange={(e) => setSumber(e.target.value)} className="isian" /></label>
          <label className="tumpuk">Waktu (wajib)<input required type="datetime-local" value={waktu} onChange={(e) => setWaktu(e.target.value)} className="isian" /></label>
          <label className="tumpuk">Catatan<input maxLength={200} value={catatan} onChange={(e) => setCatatan(e.target.value)} className="isian" /></label>
          <TombolBesar type="submit" disabled={!pilih}>Simpan status ruas</TombolBesar>
        </form>
      </div>
      {terbuka && (
        <RincianRuas
          nama={namaRuas(terbuka)}
          isi={data?.features.find((f) => f.properties.id === terbuka.id)?.properties}
          onTutup={() => setRinci(null)}
          onUbah={() => { setPilih(terbuka.id); setRinci(null); }}
        />
      )}
    </Dasbor>
  );
}
