"use client";

import { useEffect, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";
import { pasangLapisanRingkas, ZONA_KRB } from "@/lib/lapisanPeta";

export type TitikPeta = { nama: string; lat: number; lng: number; jenis: "kumpul" | "ambil" };
export type Fokus = { lat: number; lng: number; ke: number } | null;

const GAYA = {
  kumpul: { radius: 9, color: "#fff", weight: 3, fillColor: "#241c17", fillOpacity: 1 },
  ambil: { radius: 9, color: "#241c17", weight: 4, fillColor: "#fff", fillOpacity: 1 },
};

function muatSemua(L: typeof import("leaflet"), m: import("leaflet").Map, grup: import("leaflet").LayerGroup) {
  const titik = grup.getLayers().map((l) => (l as import("leaflet").CircleMarker).getLatLng());
  if (titik.length) m.fitBounds(L.latLngBounds(titik), { padding: [36, 36], maxZoom: 15 });
}

/** Peta versi terbatas untuk warga: zona rawan, gunung, titik kumpul, dan posko. Tidak keluar dari CALDERA. */
export function PetaPosko({ titik, fokus }: { titik: TitikPeta[]; fokus: Fokus }) {
  const el = useRef<HTMLDivElement>(null);
  const peta = useRef<import("leaflet").Map | null>(null);
  const penanda = useRef<import("leaflet").LayerGroup | null>(null);
  const [adaPenanda, setAdaPenanda] = useState(false);
  const [siap, setSiap] = useState(false);
  const kunci = JSON.stringify(titik);

  useEffect(() => {
    let hidup = true;
    let pengamat: ResizeObserver | undefined;
    void (async () => {
      const L = (await import("leaflet")).default;
      if (!hidup || !el.current || peta.current) return;
      const m = L.map(el.current, { scrollWheelZoom: false }).setView([-8.185, 113.035], 12);
      peta.current = m;
      setSiap(true);
      // Di aplikasi, peta dibuat saat tabnya masih tersembunyi; diukur ulang begitu tampil.
      let lebar = el.current.clientWidth;
      pengamat = new ResizeObserver(() => {
        const kini = el.current?.clientWidth ?? 0;
        if (kini === lebar) return;
        const baruTampil = lebar === 0;
        lebar = kini;
        m.invalidateSize();
        if (baruTampil && penanda.current) muatSemua(L, m, penanda.current);
      });
      pengamat.observe(el.current);
      await pasangLapisanRingkas(L, m);
    })();
    return () => { hidup = false; pengamat?.disconnect(); peta.current?.remove(); peta.current = null; };
  }, []);

  useEffect(() => {
    if (!siap) return;
    let aktif = true;
    void (async () => {
      const L = (await import("leaflet")).default;
      const m = peta.current;
      const daftar = JSON.parse(kunci) as TitikPeta[];
      if (!aktif || !m || !daftar.length) return;
      penanda.current = L.featureGroup(daftar.map((t) => {
        // Nama titik dimasukkan sebagai teks, bukan HTML.
        const nama = document.createElement("span");
        nama.textContent = t.jenis === "kumpul" ? t.nama : `Posko: ${t.nama}`;
        return L.circleMarker([t.lat, t.lng], GAYA[t.jenis]).bindTooltip(nama, { direction: "top" });
      })).addTo(m);
      if (el.current?.clientWidth) muatSemua(L, m, penanda.current);
      setAdaPenanda(true);
    })();
    return () => { aktif = false; penanda.current?.remove(); penanda.current = null; };
  }, [kunci, siap]);

  useEffect(() => {
    const m = peta.current;
    if (!fokus || !m || !adaPenanda) return;
    el.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    m.setView([fokus.lat, fokus.lng], 16);
    penanda.current?.eachLayer((l) => {
      const c = l as import("leaflet").CircleMarker;
      const di = c.getLatLng();
      if (di.lat === fokus.lat && di.lng === fokus.lng) c.openTooltip();
      else c.closeTooltip();
    });
  }, [fokus, adaPenanda]);

  return (
    <div className="tumpuk">
      <div ref={el} className="peta peta-posko" role="application" aria-label="Peta titik kumpul dan posko" />
      <ul className="legenda-posko">
        <li><i className="bulat penuh" />Titik kumpul</li>
        <li><i className="bulat" />Posko bantuan</li>
        {ZONA_KRB.map((z) => <li key={z.nama}><i style={{ background: z.warna }} />{z.nama}</li>)}
      </ul>
      <span className="kecil">Zona rawan dari peta resmi. Di luar zona bukan berarti aman.</span>
    </div>
  );
}
