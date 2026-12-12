"use client";

import { useState } from "react";
import type { z } from "zod";
import { Dasbor } from "@/components/Dasbor";
import { PetaDistribusiPreview } from "@/components/PetaDistribusiPreview";
import type { OpsiTitikRes } from "@/lib/schema";
import { useData } from "@/lib/useData";

type Opsi = z.infer<typeof OpsiTitikRes>;

/** PASCA-03: opsi dibandingkan dengan total paket sama. Tanpa kata "aman"; label SIMULASI. */
export default function Page() {
  const [sk, setSk] = useState("S1");
  const s1 = useData<Opsi>("/api/opsi-titik?skenario=S1");
  const s2 = useData<Opsi>("/api/opsi-titik?skenario=S2");
  const d = (sk === "S1" ? s1 : s2).data;
  const worst = (id: string) => Math.max(...[s1.data, s2.data].map((x) => x?.opsi.find((o) => o.id === id)?.wargaBelumTerlayani ?? 0));
  const ids = d?.opsi.map((o) => o.id) ?? [];
  const kecil = ids.length && s1.data && s2.data ? ids.reduce((a, b) => (worst(a) <= worst(b) ? a : b)) : "";

  return (
    <Dasbor judul="Logistik bantuan: perbandingan opsi titik">
      <PetaDistribusiPreview />
      <p className="catatan">Simulasi T-21: jarak melalui jaringan jalan, 12 titik permukiman sintetis, 600 paket gabungan.</p>
      <div role="tablist" aria-label="Skenario penutupan" style={{ display: "flex", gap: 12 }}>
        {["S1", "S2"].map((s) => (
          <button key={s} role="tab" aria-selected={sk === s} className={`tombol ${sk === s ? "utama" : "kedua"}`} style={{ width: "auto" }} onClick={() => setSk(s)}>Skenario penutupan {s}</button>
        ))}
      </div>
      {!d ? <p className="kartu">{(sk === "S1" ? s1 : s2).galat?.pesan ?? "Memuat…"}</p> : (
        <>
          <p className="kecil" style={{ margin: 0 }}>Total paket sama untuk semua opsi: {d.totalPaket}. {d.atribusiOsm}</p>
          <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))" }}>
            {d.opsi.map((o) => (
              <article key={o.id} className="kartu tumpuk" style={o.id === kecil ? { borderColor: "var(--kopi)", borderWidth: 3 } : undefined}>
                <strong style={{ fontSize: 20 }}>Opsi {o.id}</strong>
                {o.id === kecil && <span className="badge">Paling kecil kekurangannya (skenario terburuk)</span>}
                <div className="kecil">Rumah sintetis belum terlayani</div>
                <div className="angka-tampil" style={{ fontSize: 44 }}>{o.wargaBelumTerlayani}</div>
                <div className="kecil">Pada skenario terburuk: {worst(o.id)} · Terlayani: {o.wargaTerlayani}</div>
                <ul style={{ margin: 0, paddingLeft: 18 }}>{o.titik.map((t) => <li key={t.id}>{t.nama ?? t.id}: {t.paket} paket<br /><span className="kecil">{t.krb}</span></li>)}</ul>
                <table style={{ width: "100%", fontSize: 14 }}>
                  <thead><tr><th align="left">Permukiman</th><th align="right">Kurang paket</th></tr></thead>
                  <tbody>{o.kekuranganPerPermukiman.map((k) => <tr key={k.permukiman}><td>{k.permukiman}</td><td align="right">{k.kurangPaket}</td></tr>)}</tbody>
                </table>
              </article>
            ))}
          </div>
          <p className="kecil">Opsi ini membandingkan jarak jangkau paket, bukan tingkat bahaya. Pilihan akhir ada pada BPBD.</p>
        </>
      )}
    </Dasbor>
  );
}
