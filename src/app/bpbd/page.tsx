"use client";

import { useState } from "react";
import type { z } from "zod";
import { Atribusi } from "@/components/Atribusi";
import { BannerSimulasi } from "@/components/BannerSimulasi";
import { Dasbor } from "@/components/Dasbor";
import { KotakTeksResmi } from "@/components/KotakTeksResmi";
import { LegendaPetaDiam, PenandaStatusTandaTerima } from "@/components/PenandaStatusTandaTerima";
import { PetaDiam } from "@/components/PetaDiam";
import { TombolBesar } from "@/components/TombolBesar";
import type { PetaDiamRes } from "@/lib/schema";
import { kirim, useData } from "@/lib/useData";
import { jamWib } from "@/lib/waktu";

type Peta = z.infer<typeof PetaDiamRes>;
type Status = { gunung: { nama: string }; status: { teksResmi: string; levelAktivitas: number }; varTerakhir: { rekomendasiResmi: string; nomorLaporan: string; tanggal: string; periode: string }; tautanSumber: string; atribusi: Peta["atribusi"] };
type Daftar = { kejadian: { id: string; kode: string; status: string; dibuatPada: string }[] };
type Detail = { lini: { waktu: string; jenis: string; dusun?: string; jalur?: string }[]; teksResmi: string; tanggalAsliData?: string; atribusi: Peta["atribusi"]; kode: string; status: string };

export default function Page() {
  const peta = useData<Peta>("/api/peta-diam/aktif", 5);
  const daftar = useData<Daftar>("/api/kejadian", 5);
  const aktif = daftar.data?.kejadian.find((k) => k.status !== "EXERCISE");
  const detail = useData<Detail>(aktif ? `/api/kejadian/${aktif.id}` : null, 5);
  const status = useData<Status>("/api/status");
  const sms = useData<{ mode: string; sms: { waktu: string; dusunKode: string | null; ke: string; teks: string }[] }>(aktif ? `/api/sms/simulasi?kejadianId=${aktif.id}` : null, 5);
  const [pesan, setPesan] = useState<string | null>(null);

  const f = peta.data?.features.map((x) => x.properties) ?? [];
  const hitung = (s: string) => f.filter((x) => x.status === s).length;
  const rumah = f.reduce((a, x) => a + x.jumlahRumah, 0);
  const perkiraan = f.reduce((a, x) => a + Math.min(x.jumlahRumah, (typeof x.bacaWarga === "number" ? x.bacaWarga : 0) + x.isianManual), 0);

  async function aksi(fn: () => Promise<unknown>, ok: string) {
    setPesan(null);
    try {
      await fn();
      setPesan(ok);
      peta.muat(); daftar.muat(); detail.muat();
    } catch (e) {
      setPesan(e instanceof Error ? e.message : "Gagal");
    }
  }

  return (
    <Dasbor judul="Peta Diam">
      {detail.data && <BannerSimulasi simulasi={detail.data.status === "SIMULASI"} tanggalAsliData={detail.data.tanggalAsliData} />}
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        <TombolBesar style={{ width: "auto" }} onClick={() => aksi(() => kirim("/api/simulasi/putar", { skenarioId: "semeru-2025-11-19" }), "Simulasi diputar.")}>Putar simulasi</TombolBesar>
        {aktif && <TombolBesar varian="kedua" style={{ width: "auto" }} onClick={() => aksi(() => kirim(`/api/kejadian/${aktif.id}/kirim`, {}), "SMS dijadwalkan sesuai urutan kirim.")}>Kirim SMS ke dusun</TombolBesar>}
      </div>
      {pesan && <p className="kartu" role="status">{pesan}</p>}
      {peta.galat && !peta.data && <p className="kartu">{peta.galat.status === 404 ? "Belum ada kejadian. Putar simulasi untuk mulai." : peta.galat.pesan}</p>}

      <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))" }}>
        {([["DIUMUMKAN", "Diumumkan"], ["DITERIMA", "Diterima"], ["DIAM", "Diam"], ["BELUM_DIKIRIM", "Belum dikirim"]] as const).map(([s, l]) => (
          <div key={s} className="kartu"><div className="kecil">{l}</div><div style={{ fontSize: 36, fontWeight: 800 }}>{hitung(s)}</div></div>
        ))}
        <div className="kartu"><div className="kecil">Perkiraan jangkauan warga</div><div style={{ fontSize: 36, fontWeight: 800 }}>{rumah ? Math.round((perkiraan / rumah) * 100) : 0}%</div><div className="kecil">(sudah baca + isian manual) / jumlah rumah</div></div>
      </div>

      <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit,minmax(340px,1fr))" }}>
        <div className="tumpuk">
          <PetaDiam data={peta.data} />
          <LegendaPetaDiam />
          {peta.data && <Atribusi atribusi={peta.data.atribusi} />}
        </div>
        <div className="tumpuk">
          <section className="kartu tumpuk" aria-labelledby="perlu">
            <h2 id="perlu" style={{ margin: 0, fontSize: 20 }}>Perlu ditelepon atau didatangi</h2>
            {f.filter((x) => x.perluDidatangi).length === 0 && <p style={{ margin: 0 }}>Tidak ada.</p>}
            {f.filter((x) => x.perluDidatangi).map((x) => (
              <div key={x.kode} className="kartu" style={{ borderColor: "#7C3AED", borderWidth: 2, display: "grid", gap: 8 }}>
                <strong>{x.nama}</strong>
                <PenandaStatusTandaTerima status="DIAM" />
                {x.petugasDikirim ? <strong>Petugas dikirim</strong> : (
                  <TombolBesar style={{ minHeight: 48, fontSize: 16 }} onClick={() => aksi(() => kirim(`/api/kejadian/${aktif!.id}/dusun/${x.kode}/petugas-dikirim`), `Petugas dikirim ke ${x.nama}.`)}>Petugas dikirim</TombolBesar>
                )}
              </div>
            ))}
          </section>
          <section className="tumpuk" aria-labelledby="resmi">
            <h2 id="resmi" style={{ margin: 0, fontSize: 20 }}>Rekomendasi resmi VAR</h2>
            {status.data ? (
              <>
                <p style={{ margin: 0 }}>{status.data.gunung.nama} · Level {status.data.status.levelAktivitas} · Laporan {status.data.varTerakhir.nomorLaporan} · {status.data.varTerakhir.tanggal}</p>
                {status.data.varTerakhir.periode && <p style={{ margin: 0 }}>Periode: {status.data.varTerakhir.periode}</p>}
                <KotakTeksResmi teks={status.data.varTerakhir.rekomendasiResmi} />
                <a href={status.data.tautanSumber} target="_blank" rel="noopener noreferrer">Periksa laporan di MAGMA Indonesia</a>
                <Atribusi atribusi={status.data.atribusi} />
              </>
            ) : <p className="kartu">{status.galat?.status === 404 ? "Belum ada data status resmi di cache (worker belum mengambil dari MAGMA)." : status.galat?.pesan ?? "Memuat…"}</p>}
          </section>
        </div>
      </div>

      {sms.data?.mode !== "gateway" && aktif && (
        <section className="kartu tumpuk" aria-labelledby="smsbox">
          <h2 id="smsbox" style={{ margin: 0, fontSize: 20 }}>Kotak SMS simulasi</h2>
          <p className="kecil" style={{ margin: 0 }}>
            Mode simulasi: SMS tidak keluar ke HP. Ini isi SMS yang akan diterima kepala dusun dan relawan. Tombol balasan meniru kepala dusun membalas lewat jalur yang sama dengan SMS asli.
          </p>
          {sms.data?.sms.length === 0 && <p style={{ margin: 0 }}>Belum ada SMS. Tekan “Kirim SMS ke dusun”.</p>}
          {sms.data?.sms.map((m, i) => (
            <details key={i} className="kartu">
              <summary><strong>{m.dusunKode}</strong> · ke {m.ke} · {jamWib(m.waktu)}</summary>
              <div className="pratinjau" style={{ marginTop: 8 }}>{m.teks}</div>
            </details>
          ))}
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {[...new Set(sms.data?.sms.map((m) => m.dusunKode).filter(Boolean))].map((d) => (
              <span key={d} className="chip">
                {d}
                <button type="button" style={{ minHeight: 44 }} onClick={() => aksi(() => kirim("/api/simulasi/balas", { kejadianId: aktif.id, dusunKode: d, jenis: "YA" }), `Balasan YA dari ${d}.`)}>Balas YA</button>
                <button type="button" style={{ minHeight: 44 }} onClick={() => aksi(() => kirim("/api/simulasi/balas", { kejadianId: aktif.id, dusunKode: d, jenis: "SUDAH" }), `Balasan SUDAH dari ${d}.`)}>Balas SUDAH</button>
              </span>
            ))}
          </div>
        </section>
      )}

      <section className="kartu tumpuk" aria-labelledby="lini">
        <h2 id="lini" style={{ margin: 0, fontSize: 20 }}>Lini waktu kejadian {detail.data?.kode}</h2>
        <ol style={{ margin: 0, paddingLeft: 20, maxHeight: 280, overflow: "auto" }}>
          {detail.data?.lini.map((l, i) => <li key={i}>{jamWib(l.waktu)} · {l.jenis}{l.dusun ? ` · ${l.dusun}` : ""}{l.jalur ? ` · ${l.jalur}` : ""}</li>)}
        </ol>
      </section>
    </Dasbor>
  );
}
