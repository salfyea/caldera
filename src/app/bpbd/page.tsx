"use client";

import { useEffect, useState } from "react";
import type { z } from "zod";
import { Atribusi } from "@/components/Atribusi";
import { Dasbor } from "@/components/Dasbor";
import { Ikon } from "@/components/Ikon";
import { Kenti } from "@/components/Merek";
import { KotakTeksResmi } from "@/components/KotakTeksResmi";
import { LegendaPetaDiam, PenandaStatusTandaTerima, TAMPIL_STATUS } from "@/components/PenandaStatusTandaTerima";
import { PetaDiam } from "@/components/PetaDiam";
import { teksZonaKrb } from "@/lib/krb";
import { TombolBesar } from "@/components/TombolBesar";
import type { PetaDiamRes } from "@/lib/schema";
import { kirim, useData } from "@/lib/useData";
import { jamWib, tanggalPanjang } from "@/lib/waktu";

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

  const mulai = detail.data?.lini.find((l) => l.jenis === "SMS_TERKIRIM")?.waktu;
  const [kini, setKini] = useState(0);
  useEffect(() => {
    setKini(Date.now());
    const id = setInterval(() => setKini(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const detik = mulai && kini ? Math.max(0, Math.floor((kini - Date.parse(mulai)) / 1000)) : null;
  const dua = (n: number) => String(n).padStart(2, "0");
  const lama = detik === null ? "--:--" : detik >= 3600 ? `${Math.floor(detik / 3600)}j ${dua(Math.floor((detik % 3600) / 60))}m` : `${dua(Math.floor(detik / 60))}:${dua(detik % 60)}`;
  const menjawab = hitung("DITERIMA") + hitung("DIUMUMKAN");
  const hp = f.reduce((a, x) => a + (typeof x.bacaWarga === "number" ? x.bacaWarga : 0), 0);
  const tersamar = f.some((x) => typeof x.bacaWarga !== "number");
  const manual = f.reduce((a, x) => a + x.isianManual, 0);
  const diam = f.filter((x) => x.perluDidatangi);
  const sel = (urutan: string[]) => (
    <div className="sel" aria-hidden="true">
      {f.map((x) => x.status).sort((a, b) => urutan.indexOf(a) - urutan.indexOf(b)).map((s, i) => (
        <span key={i} style={urutan.includes(s) ? { background: TAMPIL_STATUS[s].latar } : undefined} />
      ))}
    </div>
  );
  const asli = detail.data?.tanggalAsliData;
  const atas = detail.data?.status === "SIMULASI" ? `Replay data historis${asli ? ` ${tanggalPanjang(asli)}` : ""}${mulai ? ` · kabar dikirim ${jamWib(mulai)}` : ""}` : mulai ? `Kabar dikirim ${jamWib(mulai)}` : undefined;

  return (
    <Dasbor
      judul="Peta Diam"
      atas={atas}
      aksi={
        <>
          <TombolBesar varian="kedua" className="kecil-t" ikon={<Ikon nama="putar" ukuran={18} />} onClick={() => aksi(() => kirim("/api/simulasi/putar", { skenarioId: "semeru-2025-11-19" }), "Simulasi diputar.")}>Putar simulasi</TombolBesar>
          {aktif && <TombolBesar className="kecil-t" ikon={<Ikon nama="kirim" ukuran={18} />} onClick={() => aksi(() => kirim(`/api/kejadian/${aktif.id}/kirim`, {}), "Kabar dijadwalkan sesuai urutan kirim.")}>Kirim kabar ke dusun</TombolBesar>}
        </>
      }
    >
      {pesan && <p className="kartu" role="status">{pesan}</p>}
      {aktif && <section className="kartu tumpuk" aria-label="Peninjauan distribusi bantuan">
        <strong>Peninjauan distribusi bantuan · Kejadian {aktif.kode}</strong>
        <p className="kecil">Tinjau alternatif latihan dan pembatasan resmi. Kejadian baru tidak otomatis berarti bantuan perlu dikirim.</p>
        <a className="tombol kedua" href="/bpbd/opsi#preview-05d">Tinjau usulan titik bantuan</a>
      </section>}
      {peta.galat && !peta.data && (
        <div className="kartu tumpuk tengah">
          <Kenti pose={peta.galat.status === 404 ? "tidur" : "maaf"} ukuran={130} />
          <p style={{ margin: 0 }}>{peta.galat.status === 404 ? "Belum ada kejadian. Putar simulasi untuk mulai." : peta.galat.pesan}</p>
        </div>
      )}

      <section className="kartu ringkasan" aria-label="Ringkasan">
        <div className="gelap">
          <span style={{ fontSize: 13, fontWeight: 600 }}>Sejak kabar dikirim</span>
          <span className="kode" style={{ fontSize: 40, fontWeight: 700, lineHeight: 1.1 }}>{lama}</span>
          <span style={{ fontSize: 13 }}>Batas eskalasi: menit 3 dan 6</span>
        </div>
        <div>
          <span className="kecil">Dusun menjawab</span>
          <span className="angka-tampil">{menjawab}<span className="bantu" style={{ fontSize: 20 }}> / {f.length}</span></span>
          {sel(["DIUMUMKAN", "DITERIMA", "DIAM"])}
        </div>
        <div>
          <span className="kecil">Dusun mengumumkan</span>
          <span className="angka-tampil">{hitung("DIUMUMKAN")}<span className="bantu" style={{ fontSize: 20 }}> / {f.length}</span></span>
          {sel(["DIUMUMKAN"])}
        </div>
        <div>
          <span className="kecil">Perkiraan jangkauan warga</span>
          <span className="angka-tampil">{tersamar ? "≥ " : ""}{hp}<span className="bantu" style={{ fontSize: 20 }}> HP</span></span>
          <span className="kecil">+ {manual} rumah tanpa HP (isian kepala dusun) · {rumah ? Math.round((perkiraan / rumah) * 100) : 0}% rumah</span>
        </div>
      </section>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 18, alignItems: "flex-start" }}>
        <div className="tumpuk" style={{ flex: "999 1 480px", minWidth: 0 }}>
          <PetaDiam data={peta.data} />
          <LegendaPetaDiam />
          {peta.data && <Atribusi atribusi={peta.data.atribusi} />}
        </div>
        <div className="tumpuk" style={{ flex: "1 1 320px", minWidth: 0 }}>
          <section className="kartu tumpuk" aria-labelledby="perlu" style={diam.length ? { border: "2px solid var(--st-diam)" } : undefined}>
            <h2 id="perlu">Perlu ditelepon atau didatangi{diam.length ? ` (${diam.length})` : ""}</h2>
            {diam.length === 0 && <p style={{ margin: 0 }}>Tidak ada.</p>}
            {diam.map((x) => (
              <div key={x.kode} style={{ display: "grid", gap: 8, paddingTop: 12, borderTop: "1px solid var(--garis)" }}>
                <strong>{x.nama}</strong>
                <PenandaStatusTandaTerima status="DIAM" />
                <small>{teksZonaKrb(x.labelKrb)}</small>
                {x.petugasDikirim ? <strong>Petugas dikirim</strong> : (
                  <TombolBesar className="kecil-t" style={{ width: "100%" }} onClick={() => aksi(() => kirim(`/api/kejadian/${aktif!.id}/dusun/${x.kode}/petugas-dikirim`), `Petugas dikirim ke ${x.nama}.`)}>Petugas dikirim</TombolBesar>
                )}
              </div>
            ))}
          </section>
          <section className="tumpuk" aria-labelledby="resmi">
            <h2 id="resmi">Rekomendasi resmi VAR</h2>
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
          <h2 id="smsbox">SMS cadangan (simulasi)</h2>
          <p className="kecil" style={{ margin: 0 }}>
            Mode simulasi: SMS tidak keluar ke HP. Ini isi SMS yang akan diterima kepala dusun dan relawan. Tombol balasan meniru kepala dusun membalas lewat jalur yang sama dengan SMS asli.
          </p>
          {sms.data?.sms.length === 0 && <p style={{ margin: 0 }}>Belum ada SMS. Tekan “Kirim kabar ke dusun”.</p>}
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
        <h2 id="lini">Lini waktu kejadian {detail.data?.kode}</h2>
        <ol style={{ margin: 0, paddingLeft: 20, maxHeight: 280, overflow: "auto" }}>
          {detail.data?.lini.map((l, i) => <li key={i}>{jamWib(l.waktu)} · {l.jenis}{l.dusun ? ` · ${l.dusun}` : ""}{l.jalur ? ` · ${l.jalur}` : ""}</li>)}
        </ol>
      </section>
    </Dasbor>
  );
}
