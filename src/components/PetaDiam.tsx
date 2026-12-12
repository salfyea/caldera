"use client";

import { useEffect, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";
import type { z } from "zod";
import { teksZonaKrb } from "@/lib/krb";
import type { PetaDiamRes } from "@/lib/schema";
import { TAMPIL_STATUS } from "./PenandaStatusTandaTerima";

type Peta = z.infer<typeof PetaDiamRes>;

export const namaPendek = (s: string) => s.replace(/\s*\(fiktif\)/i, "").replace(/^Dusun\s+/i, "");
const aman = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** Leaflet langsung. Warna = status tanda terima; ikon dan nama dusun ikut tampil di penanda. */
export function PetaDiam({ data, tinggi = 520 }: { data: Peta | null; tinggi?: number }) {
  const el = useRef<HTMLDivElement>(null);
  const peta = useRef<import("leaflet").Map | null>(null);
  const lapis = useRef<import("leaflet").LayerGroup | null>(null);
  const [siap, setSiap] = useState(false);
  const pas = useRef("");
  // Status sebelumnya per dusun: penanda yang baru menjawab berdenyut sekali ("tanda masuk").
  const lalu = useRef<Map<string, string> | null>(null);

  useEffect(() => {
    let hidup = true;
    (async () => {
      const L = (await import("leaflet")).default;
      if (!hidup || !el.current || peta.current) return;
      const m = L.map(el.current).setView([-8.2, 112.95], 11);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap contributors" }).addTo(m);
      lapis.current = L.layerGroup().addTo(m);
      peta.current = m;
      setSiap(true);
      setTimeout(() => m.invalidateSize(), 0);
    })();
    return () => {
      hidup = false;
      peta.current?.remove();
      peta.current = null;
      pas.current = "";
    };
  }, []);

  useEffect(() => {
    (async () => {
      const L = (await import("leaflet")).default;
      if (!peta.current || !lapis.current || !data) return;
      lapis.current.clearLayers();
      const pts: [number, number][] = [];
      const sebelum = lalu.current;
      lalu.current = new Map(data.features.map((f) => [f.properties.kode, f.properties.status]));
      for (const f of data.features) {
        const [lng, lat] = f.geometry.coordinates;
        const t = TAMPIL_STATUS[f.properties.status];
        pts.push([lat, lng]);
        const nama = aman(namaPendek(f.properties.nama));
        const s = f.properties.status;
        const masuk = !!sebelum && sebelum.get(f.properties.kode) !== s && (s === "DITERIMA" || s === "DIUMUMKAN");
        const html = `<div class="pin"><b class="${s === "DIAM" ? "diam" : ""}${masuk ? " masuk" : ""}" style="background:${t.gradasi};color:${t.warna};--c:${t.latar}">${t.ikon}</b><small>${nama}</small></div>`;
        L.marker([lat, lng], { title: `${f.properties.nama}: ${t.label}`, icon: L.divIcon({ className: "", iconSize: [0, 0], html }) })
          .bindPopup(`<strong>${aman(f.properties.nama)}</strong><br>${t.label}<br>${aman(teksZonaKrb(f.properties.labelKrb))}`)
          .addTo(lapis.current);
      }
      // Atur zoom sekali per kumpulan titik supaya geseran petugas tidak hilang tiap pembaruan.
      const kunci = pts.join();
      if (pts.length && kunci !== pas.current) {
        pas.current = kunci;
        peta.current.fitBounds(pts, { padding: [40, 40], maxZoom: 14 });
      }
    })();
  }, [data, siap]);

  return <div ref={el} className="peta" style={{ height: tinggi }} role="application" aria-label="Peta Diam: status tanda terima tiap dusun" />;
}
