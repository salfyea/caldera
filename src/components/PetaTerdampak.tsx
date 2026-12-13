"use client";

import { useEffect, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";
import { pasangLapisan } from "@/lib/lapisanPeta";

type Dusun = { nama: string; lat: number; lng: number; paketTiba: number };

/** Area pesan CAP dan zona KRB resmi, ditumpuk dengan letak dusun. CALDERA tidak menghitung wilayah sendiri. */
export function PetaTerdampak({ dusun }: { dusun: Dusun[] }) {
  const el = useRef<HTMLDivElement>(null);
  const peta = useRef<import("leaflet").Map | null>(null);
  const penanda = useRef<import("leaflet").LayerGroup | null>(null);
  const sudahPas = useRef(false);
  const [siap, setSiap] = useState(false);
  const kunci = JSON.stringify(dusun.map((d) => [d.nama, d.lat, d.lng, d.paketTiba > 0]));

  useEffect(() => {
    let hidup = true;
    void (async () => {
      const L = (await import("leaflet")).default;
      if (!hidup || !el.current || peta.current) return;
      const m = L.map(el.current, { scrollWheelZoom: false }).setView([-8.165, 113.015], 12);
      peta.current = m;
      setSiap(true);
      await pasangLapisan(L, m, { bisaDiklik: false });
    })();
    return () => { hidup = false; peta.current?.remove(); peta.current = null; penanda.current = null; sudahPas.current = false; };
  }, []);

  useEffect(() => {
    if (!siap) return;
    void (async () => {
      const L = (await import("leaflet")).default;
      const m = peta.current;
      const daftar = JSON.parse(kunci) as [string, number, number, boolean][];
      if (!m || !daftar.length) return;
      penanda.current?.remove();
      penanda.current = L.layerGroup(daftar.map(([nama, lat, lng, ada]) => {
        const teks = document.createElement("span");
        teks.textContent = `${nama}: ${ada ? "sudah ada paket tiba" : "belum ada paket tiba"}`;
        return L.circleMarker([lat, lng], { radius: 8, color: ada ? "#fff" : "#241c17", weight: ada ? 3 : 4, fillColor: ada ? "#241c17" : "#fff", fillOpacity: 1 }).bindTooltip(teks);
      })).addTo(m);
      if (!sudahPas.current) m.fitBounds(L.latLngBounds(daftar.map(([, lat, lng]) => [lat, lng])), { padding: [30, 30] });
      sudahPas.current = true;
    })();
  }, [kunci, siap]);

  return (
    <div className="tumpuk">
      <div ref={el} className="peta peta-terdampak" role="application" aria-label="Peta wilayah terdampak" />
      <ul className="legenda-posko">
        <li><i className="bulat penuh" />Dusun sudah ada paket tiba</li>
        <li><i className="bulat" />Dusun belum ada paket</li>
      </ul>
    </div>
  );
}
