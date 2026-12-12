"use client";

import { useState } from "react";
import { Dasbor } from "@/components/Dasbor";
import { KartuBantuanTiba, type DroppingKartu } from "@/components/KartuBantuanTiba";
import { TombolBesar } from "@/components/TombolBesar";
import { kirim, useData } from "@/lib/useData";

type Desa = { dusun: { kode: string; nama: string; jumlahRumah: number; kontak: { id: string; peran: string; nama: string; nomor: string; lulusUji: boolean }[] }[] };
type Drop = { dropping: (DroppingKartu & { dusunNama: string })[] };

export default function Page() {
  const d = useData<Desa>("/api/desa/dusun", 10);
  const b = useData<Drop>("/api/dropping", 10);
  const [pesan, setPesan] = useState<string | null>(null);
  const [tautan, setTautan] = useState<string | null>(null);

  async function uji(kode: string) {
    setPesan(null);
    try {
      const r = await kirim<{ terkirim: number }>("/api/uji/sms", { dusun: [kode] });
      setPesan(`SMS uji terkirim ke ${r.terkirim} kontak. Balasan YA dalam 5 menit = lulus.`);
    } catch (e) { setPesan(e instanceof Error ? e.message : "Gagal"); }
  }
  async function undang(id: string) {
    try { setTautan((await kirim<{ tautan: string }>("/api/undangan", { kontakId: id })).tautan); } catch (e) { setPesan(e instanceof Error ? e.message : "Gagal"); }
  }

  return (
    <Dasbor judul="Dasbor desa">
      {pesan && <p className="kartu" role="status">{pesan}</p>}
      {tautan && <p className="kartu" style={{ overflowWrap: "anywhere" }}><strong>Tautan undangan (berlaku 7 hari, hanya tampil sekali):</strong><br />{tautan}</p>}
      <section className="kartu tumpuk" aria-labelledby="dusun">
        <h2 id="dusun" style={{ margin: 0, fontSize: 20 }}>Dusun dan kontak</h2>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", minWidth: 640, borderCollapse: "collapse" }}>
            <thead><tr><th align="left">Dusun</th><th align="left">Kontak</th><th align="left">Uji SMS</th><th></th></tr></thead>
            <tbody>
              {d.data?.dusun.map((x) => (
                <tr key={x.kode} style={{ borderTop: "1px solid #d1d5db", verticalAlign: "top" }}>
                  <td><strong>{x.nama}</strong><div className="kecil">{x.jumlahRumah} rumah</div></td>
                  <td>{x.kontak.map((k) => <div key={k.id}>{k.peran} · {k.nama} · {k.nomor} <button type="button" onClick={() => undang(k.id)} style={{ minHeight: 44, border: "1px solid #111827", background: "#fff", borderRadius: 8 }}>Buat undangan</button></div>)}</td>
                  <td>{x.kontak.filter((k) => k.peran !== "R6").map((k) => <div key={k.id}><span className="badge" style={k.lulusUji ? { background: "#1E3A8A", color: "#fff" } : { background: "#EDE9FE", color: "#5B21B6", borderColor: "#5B21B6" }}>{k.lulusUji ? "✓ Lulus" : "! Belum lulus"}</span></div>)}</td>
                  <td><TombolBesar style={{ minHeight: 48, fontSize: 16 }} onClick={() => uji(x.kode)}>Kirim SMS uji</TombolBesar></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {d.galat && <p className="galat">{d.galat.pesan}</p>}
      </section>
      <section className="tumpuk" aria-labelledby="bantuan">
        <h2 id="bantuan" style={{ margin: 0, fontSize: 20 }}>Bantuan menunggu konfirmasi</h2>
        {b.data?.dropping.filter((x) => !x.tiba).length === 0 && <p className="kartu">Tidak ada.</p>}
        {b.data?.dropping.filter((x) => !x.tiba).map((x) => (
          <div key={x.id} className="tumpuk"><strong>{x.dusunNama}</strong><KartuBantuanTiba dropping={x} endpoint={`/api/dropping/${x.id}/konfirmasi`} /></div>
        ))}
      </section>
    </Dasbor>
  );
}
