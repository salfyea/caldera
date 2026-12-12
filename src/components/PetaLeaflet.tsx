"use client";

import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";

type Titik = { lat: number; lng: number };

/**
 * Peta Leaflet langsung (tanpa react-leaflet, lisensinya bukan OSI). Ubin OSM.
 * Versi awal oleh Salwa untuk memilih titik (T-24); Alifian boleh memperluas untuk GeoJSON (T-18/T-22).
 */
export function PetaLeaflet({
  pusat,
  zoom = 13,
  titik,
  onPilih,
  tinggi = 280,
}: {
  pusat: Titik;
  zoom?: number;
  titik?: Titik | null;
  onPilih?: (t: Titik) => void;
  tinggi?: number;
}) {
  const el = useRef<HTMLDivElement>(null);
  const peta = useRef<import("leaflet").Map | null>(null);
  const penanda = useRef<import("leaflet").CircleMarker | null>(null);
  const kembali = useRef(onPilih);
  kembali.current = onPilih;

  useEffect(() => {
    let hidup = true;
    (async () => {
      const L = (await import("leaflet")).default;
      if (!hidup || !el.current || peta.current) return;
      const m = L.map(el.current).setView([pusat.lat, pusat.lng], zoom);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: "© OpenStreetMap contributors",
      }).addTo(m);
      m.on("click", (e) => kembali.current?.({ lat: e.latlng.lat, lng: e.latlng.lng }));
      peta.current = m;
    })();
    return () => {
      hidup = false;
      peta.current?.remove();
      peta.current = null;
      penanda.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    (async () => {
      const L = (await import("leaflet")).default;
      const m = peta.current;
      if (!m) return;
      penanda.current?.remove();
      penanda.current = null;
      if (titik) {
        m.setView([titik.lat, titik.lng], Math.max(m.getZoom(), 16));
        penanda.current = L.circleMarker([titik.lat, titik.lng], { radius: 10, color: "#111827", fillColor: "#111827", fillOpacity: 0.8 }).addTo(m);
      }
    })();
  }, [titik]);

  return <div ref={el} style={{ height: tinggi, borderRadius: 12, border: "1px solid #d1d5db" }} role="application" aria-label="Peta, ketuk untuk memilih titik" />;
}
