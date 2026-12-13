"use client";

import { ImporCsv } from "@/components/ImporCsv";
import { Sapa } from "@/components/Sapa";
import { useState } from "react";
import { AbsenWarga } from "@/components/AbsenWarga";
import { Dasbor } from "@/components/Dasbor";
import { KartuBantuanTiba, type DroppingKartu } from "@/components/KartuBantuanTiba";
import { TombolBesar } from "@/components/TombolBesar";
import { kirim, useData } from "@/lib/useData";
import { beritahu } from "@/lib/beritahu";

type Desa = { dusun: { kode: string; nama: string; jumlahRumah: number; kontak: { id: string; peran: string; nama: string; nomor: string; lulusUji: boolean }[] }[] };
type Drop = { dropping: (DroppingKartu & { dusunNama: string })[] };

const PERAN: Record<string, string> = { R4: "Kepala dusun", R5: "Cadangan", R6: "Relawan" };

export default function Page() {
  const d = useData<Desa>("/api/desa/dusun", 10);
  const b = useData<Drop>("/api/dropping", 10);
  const [tautan, setTautan] = useState<string | null>(null);

  async function uji(kode: string) {
    await beritahu.janji(kirim<{ terkirim: number }>("/api/uji/sms", { dusun: [kode] }), {
      memuat: "Mengirim SMS uji (contoh)",
      sukses: (r) => `SMS uji dicatat untuk ${r.terkirim} kontak, tidak keluar ke HP`,
      galat: "SMS uji belum terkirim",
    }).then(() => d.muat()).catch(() => {});
  }
  async function undang(id: string) {
    try { setTautan((await kirim<{ tautan: string }>("/api/undangan", { kontakId: id })).tautan); beritahu.sukses("Tautan undangan dibuat", "Salin sekarang, tautan hanya tampil sekali."); } catch (e) { beritahu.galat("Tautan belum dibuat", e); }
  }

  return (
    <Dasbor judul="Dasbor desa" pose="melambai" sapa="Pastikan tiap dusun punya kepala dusun dan cadangan yang bisa dihubungi.">
      {tautan && <p className="kartu" style={{ overflowWrap: "anywhere" }}><strong>Tautan undangan (berlaku 7 hari, hanya tampil sekali):</strong><br />{tautan}</p>}
      <section className="tumpuk" aria-labelledby="dusun">
        <h2 id="dusun">Dusun dan kontak</h2>
        <div style={{ display: "grid", gap: 10, gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))" }}>
          {d.data?.dusun.map((x) => {
            const diuji = x.kontak.filter((k) => k.peran !== "R6");
            const lulus = diuji.filter((k) => k.lulusUji).length;
            return (
              <article key={x.kode} className="kartu tumpuk">
                <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "baseline" }}>
                  <strong>{x.nama}</strong><span className="kecil">{x.jumlahRumah} rumah</span>
                </div>
                {x.kontak.map((k) => (
                  <div key={k.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                    <span style={{ display: "grid", minWidth: 0 }}><b style={{ fontSize: 14 }}>{k.nama}</b><span className="kecil">{PERAN[k.peran] ?? k.peran} · {k.nomor}</span></span>
                    <button type="button" onClick={() => undang(k.id)} className="tombol kedua kecil-t" style={{ fontSize: 13, minHeight: 40 }}>Undang</button>
                  </div>
                ))}
                <details className="lipat">
                  <summary>Uji SMS: {lulus}/{diuji.length} lulus</summary>
                  <TombolBesar varian="kedua" className="kecil-t" onClick={() => uji(x.kode)}>Uji SMS (contoh)</TombolBesar>
                </details>
              </article>
            );
          })}
        </div>
        {d.galat && <p className="galat">{d.galat.pesan}</p>}
        <ImporCsv />
      </section>
      <section className="tumpuk" aria-labelledby="bantuan">
        <h2 id="bantuan">Bantuan menunggu konfirmasi</h2>
        {b.data?.dropping.filter((x) => !x.tiba).length === 0 && <Sapa pose="santai">Belum ada bantuan yang menunggu konfirmasi.</Sapa>}
        {b.data?.dropping.filter((x) => !x.tiba).map((x) => (
          <div key={x.id} className="tumpuk"><strong>{x.dusunNama}</strong><KartuBantuanTiba dropping={x} endpoint={`/api/dropping/${x.id}/konfirmasi`} /></div>
        ))}
      </section>
      <AbsenWarga url="/api/absen" />
    </Dasbor>
  );
}
