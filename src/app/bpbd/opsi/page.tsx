"use client";

import { useState } from "react";
import type { z } from "zod";
import { Dasbor } from "@/components/Dasbor";
import { Ikon } from "@/components/Ikon";
import { PetaDistribusiPreview } from "@/components/PetaDistribusiPreview";
import { RincianTitik } from "@/components/RincianTitik";
import type { OpsiTitikRes } from "@/lib/schema";
import { useData } from "@/lib/useData";

type Opsi = z.infer<typeof OpsiTitikRes>;

/** PASCA-03: opsi dibandingkan dengan total paket sama. Tanpa kata "aman"; label SIMULASI. */
export default function Page() {
  const s1 = useData<Opsi>("/api/opsi-titik?skenario=S1");
  const s2 = useData<Opsi>("/api/opsi-titik?skenario=S2");
  const [rinci, setRinci] = useState<{ opsi: string; titik: Opsi["opsi"][number]["titik"][number] } | null>(null);
  const d1 = s1.data, d2 = s2.data;
  const kurang = (x: Opsi | null, id: string) => x?.opsi.find((o) => o.id === id)?.wargaBelumTerlayani ?? 0;
  const worst = (id: string) => Math.max(kurang(d1, id), kurang(d2, id));
  const terkecil = d1 && d2 ? Math.min(...d2.opsi.map((o) => worst(o.id))) : null;
  const galat = s1.galat ?? s2.galat;

  return (
    <Dasbor judul="Titik bantuan" pose="bantuan" sapa="Ini perbandingan untuk ditimbang. Yang memutuskan tetap BPBD.">
      <p className="catatan">Angka contoh: jarak lewat jalan, 12 permukiman contoh, total paket sama untuk semua opsi. Pilihan akhir ada pada BPBD.</p>
      {!d1 || !d2 ? <p className="kartu">{galat?.pesan ?? "Memuat…"}</p> : (
        <>
          <div style={{ display: "grid", gap: 12, gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))" }}>
            {d2.opsi.map((o) => (
              <article key={o.id} className="kartu tumpuk" style={worst(o.id) === terkecil ? { border: "2px solid var(--kopi)" } : undefined}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <h2>Opsi {o.id}</h2>
                  {worst(o.id) === terkecil && <span className="badge">Paling sedikit kekurangan</span>}
                </div>
                {([["Satu jalan putus", d1], ["Dua jalan putus", d2]] as const).map(([label, d]) => {
                  const terlayani = d.opsi.find((x) => x.id === o.id)?.wargaTerlayani ?? 0;
                  return (
                    <div key={label} style={{ display: "grid", gap: 4 }}>
                      <div className="kecil" style={{ display: "flex", justifyContent: "space-between" }}><span>{label}</span><span><b>{terlayani}</b> / {d.totalPaket} rumah</span></div>
                      <div className="batang" aria-hidden="true"><span style={{ width: `${(terlayani / d.totalPaket) * 100}%` }} /></div>
                    </div>
                  );
                })}
                <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "grid", gap: 8 }}>
                  {o.titik.map((t) => (
                    <li key={t.id} className="baris-ikon" style={{ alignItems: "flex-start" }}>
                      <Ikon nama="kotak" ukuran={18} />
                      <div><button type="button" className="tautan" onClick={() => setRinci({ opsi: o.id, titik: t })}>{t.nama ?? t.id} · {t.paket} paket</button><span className="kecil">{t.krb}</span></div>
                    </li>
                  ))}
                </ul>
                <details className="lipat">
                  <summary>Kekurangan per permukiman</summary>
                  <table style={{ width: "100%", fontSize: 14 }}>
                    <thead><tr><th align="left">Permukiman</th><th align="right">Satu putus</th><th align="right">Dua putus</th></tr></thead>
                    <tbody>{o.kekuranganPerPermukiman.map((k) => <tr key={k.permukiman}><td>{k.permukiman}</td><td align="right">{d1.opsi.find((x) => x.id === o.id)?.kekuranganPerPermukiman.find((y) => y.permukiman === k.permukiman)?.kurangPaket ?? 0}</td><td align="right">{k.kurangPaket}</td></tr>)}</tbody>
                  </table>
                </details>
              </article>
            ))}
          </div>
          <p className="kecil" style={{ margin: 0 }}>Perbandingan ini soal jarak jangkau paket, bukan tingkat bahaya. {d2.atribusiOsm}</p>
        </>
      )}
      <PetaDistribusiPreview />
      {rinci && (
        <RincianTitik
          nama={rinci.titik.nama ?? rinci.titik.id}
          paket={rinci.titik.paket}
          semua={(d2?.opsi.find((o) => o.id === rinci.opsi)?.titik ?? []).map((t) => ({ nama: t.nama ?? t.id, paket: t.paket }))}
          onTutup={() => setRinci(null)}
          baris={[
            ["Dipakai di", `Opsi ${d2?.opsi.filter((o) => o.titik.some((t) => t.id === rinci.titik.id)).map((o) => o.id).join(", ") || rinci.opsi}`],
            ["Zona rawan (MAGMA)", rinci.titik.krb ?? "Belum diperiksa"],
            ["Koordinat", <span key="k" className="kode">{rinci.titik.lat.toFixed(5)}, {rinci.titik.lng.toFixed(5)}</span>],
            ["Di peta", <a key="p" href={`https://www.openstreetmap.org/?mlat=${rinci.titik.lat}&mlon=${rinci.titik.lng}#map=16/${rinci.titik.lat}/${rinci.titik.lng}`} target="_blank" rel="noopener noreferrer">Buka OpenStreetMap</a>],
          ]}
        />
      )}
    </Dasbor>
  );
}
