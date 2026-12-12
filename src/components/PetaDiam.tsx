"use client";

import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";
import type { z } from "zod";
import type { PetaDiamRes } from "@/lib/schema";
import { TAMPIL_STATUS } from "./PenandaStatusTandaTerima";

type Peta = z.infer<typeof PetaDiamRes>;

/** Leaflet langsung. Warna = status tanda terima; label teks ikut di tooltip. */
export function PetaDiam({ data, tinggi = 420 }: { data: Peta | null; tinggi?: number }) {
  const el = useRef<HTMLDivElement>(null);
  const peta = useRef<import("leaflet").Map | null>(null);
  const lapis = useRef<import("leaflet").LayerGroup | null>(null);

  useEffect(() => {
    let hidup = true;
    (async () => {
      const L = (await import("leaflet")).default;
      if (!hidup || !el.current || peta.current) return;
      const m = L.map(el.current).setView([-8.2, 112.95], 11);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap contributors" }).addTo(m);
      lapis.current = L.layerGroup().addTo(m);
      peta.current = m;
      setTimeout(() => m.invalidateSize(), 0);
    })();
    return () => {
      hidup = false;
      peta.current?.remove();
      peta.current = null;
    };
  }, []);

  useEffect(() => {
    (async () => {
      const L = (await import("leaflet")).default;
      if (!peta.current || !lapis.current || !data) return;
      lapis.current.clearLayers();
      const pts: [number, number][] = [];
      for (const f of data.features) {
        const [lng, lat] = f.geometry.coordinates;
        const t = TAMPIL_STATUS[f.properties.status];
        pts.push([lat, lng]);
        L.circleMarker([lat, lng], { radius: 14, color: "#111827", weight: 2, fillColor: t.latar, fillOpacity: 0.95 })
          .bindTooltip(`${t.ikon} ${f.properties.nama}: ${t.label}`, { permanent: false })
          .addTo(lapis.current);
        L.marker([lat, lng], { interactive: false, icon: L.divIcon({ className: "", html: `<div style="font:700 13px Inter,system-ui;color:${t.warna};text-align:center;width:28px;margin:-9px 0 0 -14px">${t.ikon}</div>` }) }).addTo(lapis.current);
      }
      if (pts.length) peta.current.fitBounds(pts, { padding: [30, 30], maxZoom: 13 });
    })();
  }, [data]);

  return <div ref={el} style={{ height: tinggi, borderRadius: 12, border: "1px solid #d1d5db" }} role="application" aria-label="Peta Diam: status tanda terima tiap dusun" />;
}
