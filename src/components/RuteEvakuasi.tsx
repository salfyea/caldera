"use client";

import "leaflet/dist/leaflet.css";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Ikon } from "@/components/Ikon";
import { arahAwal, cariRute, garisRuas, menitJalan, ruasTertutup, teksJarak, type Graf, type Titik } from "@/lib/rute";

export type Tujuan = { nama: string; lat: number; lng: number; petugas?: boolean };

const CONTOH: Titik = [113.0165506, -8.1576461];
const balik = (p: Titik): [number, number] => [p[1], p[0]];

/**
 * Jalan kaki terpendek dari posisi HP ke tujuan, dihitung di HP (jalan tanpa sinyal setelah sekali dibuka).
 * Tujuan pertama adalah pilihan awal.
 */
export function RuteEvakuasi({ tujuan, tutup, judul, zona = true }: { tujuan: Tujuan[]; tutup: Titik[][]; judul: string; zona?: boolean }) {
  const [graf, setGraf] = useState<Graf | null>(null);
  const [posisi, setPosisi] = useState<Titik | null>(null);
  const [asal, setAsal] = useState<"gps" | "peta" | "contoh" | null>(null);
  const [pilih, setPilih] = useState(0);
  const [pesan, setPesan] = useState("");
  const [teksZona, setTeksZona] = useState("");
  const wadah = useRef<HTMLDivElement>(null);
  const peta = useRef<{ L: typeof import("leaflet"); m: import("leaflet").Map; lapis: import("leaflet").LayerGroup } | null>(null);
  const [siap, setSiap] = useState(false);
  const pantau = useRef<number | null>(null);
  const zonaDicek = useRef(false);
  const aktif = asal !== null;

  useEffect(() => {
    void fetch("/rute/jalan.json").then((r) => r.json()).then(setGraf).catch(() => setPesan("Peta jalan belum tersimpan di HP ini. Buka sekali saat ada sinyal."));
    return () => { if (pantau.current !== null) navigator.geolocation.clearWatch(pantau.current); };
  }, []);

  const berhenti = () => {
    if (pantau.current !== null) navigator.geolocation.clearWatch(pantau.current);
    pantau.current = null;
  };

  const dariGps = useCallback(() => {
    setAsal("gps");
    setPesan("Mencari posisi HP…");
    if (!navigator.geolocation) return setPesan("HP ini tidak bisa membaca lokasi. Ketuk peta untuk menandai posisimu.");
    berhenti();
    pantau.current = navigator.geolocation.watchPosition(
      (p) => {
        setPosisi([p.coords.longitude, p.coords.latitude]);
        setPesan("");
        if (zona && !zonaDicek.current && navigator.onLine) {
          zonaDicek.current = true;
          void fetch("/api/zona", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lat: p.coords.latitude, lng: p.coords.longitude }) })
            .then((r) => (r.ok ? r.json() : null))
            .then((j) => setTeksZona(j?.teks ?? ""))
            .catch(() => {});
        }
      },
      () => setPesan("Lokasi tidak bisa dibaca. Ketuk peta untuk menandai posisimu."),
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 },
    );
  }, [zona]);

  const tertutup = useMemo(() => (graf ? ruasTertutup(graf, tutup) : new Set<number>()), [graf, tutup]);
  const t = tujuan[Math.min(pilih, tujuan.length - 1)];
  const rute = useMemo(() => (graf && posisi && t ? cariRute(graf, posisi, [t.lng, t.lat], tertutup) : null), [graf, posisi, t, tertutup]);
  const diLuar = !!rute && rute.keJalan > 500;

  function terdekat(petugas: boolean) {
    if (!graf || !posisi) return;
    let terbaik = -1, meter = Infinity;
    tujuan.forEach((x, i) => {
      if (!!x.petugas !== petugas) return;
      const r = cariRute(graf, posisi, [x.lng, x.lat], tertutup);
      if (r && r.meter < meter) { meter = r.meter; terbaik = i; }
    });
    if (terbaik >= 0) setPilih(terbaik);
  }

  useEffect(() => {
    if (!aktif || !graf || !wadah.current || peta.current) return;
    let batal = false;
    void (async () => {
      const L = (await import("leaflet")).default;
      if (batal || !wadah.current || peta.current) return;
      const m = L.map(wadah.current, { preferCanvas: true, scrollWheelZoom: false }).setView([-8.165, 113.016], 14);
      if (navigator.onLine) L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, opacity: 0.55 }).addTo(m);
      // Jalan digambar dari data di HP, jadi peta tetap terbaca tanpa sinyal.
      L.polyline(graf.e.map((_, i) => garisRuas(graf, i).map(balik)), { color: "#b9a084", weight: 2, interactive: false }).addTo(m);
      m.attributionControl.addAttribution("© OpenStreetMap contributors");
      m.on("click", (e) => { berhenti(); setAsal("peta"); setPesan(""); setPosisi([e.latlng.lng, e.latlng.lat]); });
      peta.current = { L, m, lapis: L.layerGroup().addTo(m) };
      setSiap(true);
    })();
    return () => { batal = true; };
  }, [aktif, graf]);

  useEffect(() => () => { peta.current?.m.remove(); peta.current = null; }, []);

  const pernahPas = useRef("");
  useEffect(() => {
    const p = peta.current;
    if (!p || !t) return;
    const { L, m, lapis } = p;
    lapis.clearLayers();
    for (const g of tutup) L.polyline(g.map(balik), { color: "#8e2a5e", weight: 6, dashArray: "8 8" }).bindTooltip("Ditutup petugas").addTo(lapis);
    if (rute && !diLuar) {
      L.polyline(rute.garis.map(balik), { color: "#fff", weight: 10 }).addTo(lapis);
      L.polyline(rute.garis.map(balik), { color: "#3d2b1f", weight: 6 }).addTo(lapis);
    }
    const namaTujuan = document.createElement("span");
    namaTujuan.textContent = t.nama.split(": ").pop()!;
    L.circleMarker([t.lat, t.lng], { radius: 10, color: "#fff", weight: 3, fillColor: "#3d2b1f", fillOpacity: 1 }).bindTooltip(namaTujuan, { permanent: true, direction: "auto" }).addTo(lapis);
    if (posisi) L.circleMarker(balik(posisi), { radius: 8, color: "#3d2b1f", weight: 3, fillColor: "#e9c99d", fillOpacity: 1 }).bindTooltip("Posisimu").addTo(lapis);
    // Geser peta hanya saat rute pertama muncul atau tujuan berganti, bukan tiap GPS bergerak.
    const kunci = `${t.nama}|${asal}|${posisi && asal !== "gps" ? posisi.join() : ""}|${!!rute}`;
    if (kunci !== pernahPas.current) {
      pernahPas.current = kunci;
      if (rute && !diLuar) m.fitBounds(L.latLngBounds(rute.garis.map(balik)), { padding: [30, 30], maxZoom: 17 });
      else m.setView([t.lat, t.lng], 14);
    }
  }, [siap, posisi, rute, t, tutup, diLuar, asal]);

  if (!t) return null;
  const adaPetugas = tujuan.some((x) => x.petugas);
  return (
    <section className="kartu tumpuk rute" aria-label={judul}>
      <h2 style={{ margin: 0 }} className="judul-kolom">{judul}</h2>
      {tujuan.length > 1 && (
        <label className="rute-pilih">Menuju
          <select value={pilih} onChange={(e) => setPilih(Number(e.target.value))}>
            {tujuan.map((x, i) => <option key={x.nama} value={i}>{x.nama.split(": ").pop()}</option>)}
          </select>
        </label>
      )}
      {!aktif ? (
        <>
          <button type="button" className="tombol utama" onClick={dariGps}><Ikon nama="pin" />Tunjukkan jalan dari posisi saya</button>
          <button type="button" className="tautan" onClick={() => { setAsal("contoh"); setPosisi(CONTOH); setPesan(""); }}>Coba dari titik contoh</button>
        </>
      ) : (
        <>
          {pesan && <span className="kecil" role="status">{pesan}</span>}
          {diLuar && <span className="kecil" role="status">Posisimu di luar peta jalan sekitar Sumberwuluh. Ketuk peta untuk mencoba dari titik lain.</span>}
          {rute && !diLuar && (
            <div className="rute-angka" role="status">
              <b>{teksJarak(rute.meter)}</b>
              <span>sekitar {menitJalan(rute.meter)} menit jalan kaki · mulai ke arah {arahAwal(rute.garis)}{asal === "contoh" ? " · dari titik contoh" : ""}</span>
            </div>
          )}
          {posisi && graf && !rute && <span className="kecil" role="status">Tidak ada jalan tersambung ke tujuan ini. Ikuti arahan petugas.</span>}
          <div ref={wadah} className="rute-peta" role="region" aria-label={`Peta rute menuju ${t.nama}`} />
          <div className="rute-tombol">
            <button type="button" className="tombol kedua kecil-t" onClick={dariGps}>Posisi HP</button>
            {tujuan.filter((x) => !x.petugas).length > 1 && <button type="button" className="tombol kedua kecil-t" disabled={!posisi} onClick={() => terdekat(false)}>Titik kumpul terdekat</button>}
            {adaPetugas && <button type="button" className="tombol kedua kecil-t" disabled={!posisi} onClick={() => terdekat(true)}>Petugas terdekat</button>}
          </div>
          {teksZona && <span className="kecil">Data zona untuk posisimu (MAGMA): {teksZona}</span>}
        </>
      )}
      <span className="kecil">Jalur terpendek di peta jalan, bukan jaminan aman. Ikuti petugas dan rambu evakuasi.</span>
    </section>
  );
}
