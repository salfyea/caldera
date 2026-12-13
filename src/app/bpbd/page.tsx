"use client";

import { Sapa } from "@/components/Sapa";
import { useEffect, useRef, useState } from "react";
import type { z } from "zod";
import { Atribusi } from "@/components/Atribusi";
import { Dasbor } from "@/components/Dasbor";
import { Ikon } from "@/components/Ikon";
import { Kenti } from "@/components/Merek";
import { RincianDusun } from "@/components/RincianDusun";
import { KartuCuaca } from "@/components/KartuCuaca";
import { KotakTeksResmi } from "@/components/KotakTeksResmi";
import { LegendaPetaDiam, PenandaStatusTandaTerima, TAMPIL_STATUS } from "@/components/PenandaStatusTandaTerima";
import { namaPendek, PetaDiam } from "@/components/PetaDiam";
import { teksZonaKrb } from "@/lib/krb";
import { TombolBesar } from "@/components/TombolBesar";
import type { PetaDiamRes } from "@/lib/schema";
import { kirim, useData } from "@/lib/useData";
import { jamWib, tanggalPanjang } from "@/lib/waktu";
import { beritahu } from "@/lib/beritahu";
import CallChip, { type CallChipStatus } from "@/components/rb/CallChip";
import FuseButton from "@/components/rb/FuseButton";

type Peta = z.infer<typeof PetaDiamRes>;
type Status = { gunung: { nama: string }; status: { teksResmi: string; levelAktivitas: number }; varTerakhir: { rekomendasiResmi: string; nomorLaporan: string; tanggal: string; periode: string }; tautanSumber: string; atribusi: Peta["atribusi"] };
type Daftar = { kejadian: { id: string; kode: string; status: string; dibuatPada: string }[] };
type Detail = { lini: { waktu: string; jenis: string; dusun?: string; jalur?: string }[]; teksResmi: string; tanggalAsliData?: string; atribusi: Peta["atribusi"]; kode: string; status: string };

const LINI: Record<string, string> = {
  KEJADIAN_DIBENTUK: "Kejadian dibuat",
  SMS_TERKIRIM: "Kabar dikirim",
  SMS_CADANGAN_TERKIRIM: "Kabar dikirim ke kontak cadangan",
  DITERIMA: "Kepala dusun sudah terima",
  DIUMUMKAN: "Sudah diumumkan ke warga",
  ESKALASI_CADANGAN: "Belum menjawab: dialihkan ke cadangan",
  ESKALASI_BPBD_DIAM: "Dusun diam: perlu petugas",
  PETUGAS_DIKIRIM: "Petugas dikirim",
  BANTUAN_TIBA: "Bantuan tiba",
};

export default function Page() {
  const peta = useData<Peta>("/api/peta-diam/aktif", 10);
  const daftar = useData<Daftar>("/api/kejadian", 30);
  const aktif = daftar.data?.kejadian.find((k) => k.status !== "EXERCISE");
  const detail = useData<Detail>(aktif ? `/api/kejadian/${aktif.id}` : null, 15);
  const status = useData<Status>("/api/status");
  const sms = useData<{ mode: string; sms: { waktu: string; dusunKode: string | null; ke: string; teks: string }[] }>(aktif ? `/api/sms/simulasi?kejadianId=${aktif.id}` : null, 5);
  const [pilih, setPilih] = useState<string | null>(null);
  const [chip, setChip] = useState<{ nama: string; arg: string; status: CallChipStatus } | null>(null);

  const f = peta.data?.features.map((x) => x.properties) ?? [];
  // Ubin dusun yang baru menjawab berdenyut sekali (1,3 detik), sama seperti penanda di peta.
  const statusLalu = useRef<Map<string, string> | null>(null);
  const masukSampai = useRef(new Map<string, number>());
  useEffect(() => {
    if (!peta.data) return;
    const kini = new Map(peta.data.features.map((x) => [x.properties.kode, x.properties.status as string]));
    const lalu = statusLalu.current;
    let ada = false;
    if (lalu) kini.forEach((s, k) => { if (lalu.get(k) !== s && (s === "DITERIMA" || s === "DIUMUMKAN")) { masukSampai.current.set(k, Date.now() + 1300); ada = true; } });
    statusLalu.current = kini;
    if (ada) setKini(Date.now());
  }, [peta.data]);
  const hitung = (s: string) => f.filter((x) => x.status === s).length;
  const rumah = f.reduce((a, x) => a + x.jumlahRumah, 0);
  const perkiraan = f.reduce((a, x) => a + Math.min(x.jumlahRumah, (typeof x.bacaWarga === "number" ? x.bacaWarga : 0) + x.isianManual), 0);

  // Call Chip (React Bits) memperlihatkan panggilan yang sedang berjalan; Sileo memberi hasil akhirnya.
  async function aksi(fn: () => Promise<unknown>, ok: string, nama = "aksi", arg = "") {
    setChip({ nama, arg, status: "running" });
    try {
      await fn();
      setChip({ nama, arg, status: "done" });
      beritahu.sukses(ok);
      peta.muat(); daftar.muat(); detail.muat();
    } catch (e) {
      setChip({ nama, arg, status: "error" });
      beritahu.galat("Belum berhasil", e, "Periksa sambungan, lalu coba lagi.");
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
        <span key={i} style={urutan.includes(s) ? { background: TAMPIL_STATUS[s].gradasi } : undefined} />
      ))}
    </div>
  );
  const asli = detail.data?.tanggalAsliData;
  const namaDusun = new Map(f.map((x) => [x.kode, namaPendek(x.nama)]));
  const atas = detail.data?.status === "SIMULASI" ? `Replay data historis${asli ? ` ${tanggalPanjang(asli)}` : ""}${mulai ? ` · kabar dikirim ${jamWib(mulai)}` : ""}` : mulai ? `Kabar dikirim ${jamWib(mulai)}` : undefined;

  return (
    <Dasbor
      judul="Peta Diam"
      atas={atas}
      aksi={
        <>
          {chip && <CallChip icon="terminal" name={chip.nama} argument={chip.arg} status={chip.status} expectedMs={1500} size={44} radius={22} showTimer surfaceColor="#fffdf9" color="#3d2b1f" progressColor="#8a6649" progressOpacity={0.14} doneColor="#3d2b1f" errorColor="#241c17" style={{ border: "1px solid var(--garis)" }} />}
          <TombolBesar varian="kedua" className="kecil-t" disabled={chip?.status === "running"} ikon={<Ikon nama="putar" ukuran={18} />} onClick={() => aksi(() => kirim("/api/simulasi/putar", { skenarioId: "semeru-2025-11-19" }), "Simulasi diputar", "putar", "semeru-2025-11-19")}>Putar simulasi</TombolBesar>
          {aktif && <TombolBesar className="kecil-t" disabled={chip?.status === "running"} ikon={<Ikon nama="kirim" ukuran={18} />} onClick={() => aksi(() => kirim(`/api/kejadian/${aktif.id}/kirim`, {}), "Kabar dijadwalkan sesuai urutan kirim", "kirim", `${f.length || 12} dusun`)}>Kirim kabar ke dusun</TombolBesar>}
        </>
      }
    >
      {peta.galat && !peta.data && (
        <div className="kartu tumpuk tengah">
          <Kenti pose={peta.galat.status === 404 ? "tidur" : "maaf"} ukuran={130} />
          <p style={{ margin: 0 }}>{peta.galat.status === 404 ? "Belum ada kejadian. Tekan tombol putar untuk mulai." : peta.galat.pesan}</p>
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

      <div style={{ display: "flex", flexWrap: "wrap", gap: 16, alignItems: "flex-start" }}>
        <div className="tumpuk" style={{ flex: "999 1 480px", minWidth: 0 }}>
          <PetaDiam data={peta.data} tinggi={420} onPilih={setPilih} />
          <LegendaPetaDiam />
          {peta.data && <Atribusi atribusi={peta.data.atribusi} />}
        </div>
        <div className="tumpuk" style={{ flex: "1 1 320px", minWidth: 0 }}>
          <section className="kartu tumpuk" aria-labelledby="perlu" style={diam.length ? { border: "2px solid var(--st-diam)" } : undefined}>
            <h2 id="perlu">Perlu ditelepon atau didatangi{diam.length ? ` (${diam.length})` : ""}</h2>
            {diam.length === 0 && <Sapa pose="senang" ukuran={56}>Belum ada dusun yang perlu didatangi.</Sapa>}
            {diam.map((x) => (
              <div key={x.kode} style={{ display: "grid", gap: 6, paddingTop: 10, borderTop: "1px solid var(--garis)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                  <button type="button" className="tautan" onClick={() => setPilih(x.kode)}>{x.nama}</button>
                  <PenandaStatusTandaTerima status="DIAM" />
                </div>
                <span className="kecil">{teksZonaKrb(x.labelKrb)}</span>
                {x.petugasDikirim ? <strong>Petugas dikirim</strong> : (
                  // Fuse Button: 4 detik untuk membatalkan sebelum tercatat di lini waktu dan log audit.
                  <FuseButton label="Tandai petugas dikirim" doneLabel="Tercatat" undoLabel="Batal" undoWindow={4000} commitOn="fuseEnd" size="md" radius={999} onCommit={() => aksi(() => kirim(`/api/kejadian/${aktif!.id}/dusun/${x.kode}/petugas-dikirim`), `Petugas dikirim ke ${x.nama}`, "petugas", x.kode)} />
                )}
              </div>
            ))}
          </section>
          <KartuCuaca />
          {f.length > 0 && (
            <section className="tumpuk" aria-labelledby="papan">
              <h2 id="papan">Papan dusun</h2>
              <ul className="papan">
                {[...f].sort((a, b) => a.urutanKirim - b.urutanKirim).map((x) => (
                  <li key={x.kode}>
                    <button
                      type="button"
                      className={`ubin-dusun${(masukSampai.current.get(x.kode) ?? 0) > kini ? " masuk" : ""}`}
                      style={{ borderLeftColor: TAMPIL_STATUS[x.status].latar, ["--c" as string]: TAMPIL_STATUS[x.status].latar }}
                      onClick={() => setPilih(x.kode)}
                      aria-label={`Rincian ${x.nama}: ${TAMPIL_STATUS[x.status].label}`}
                    >
                    <b>{namaPendek(x.nama)}</b>
                    <span><span aria-hidden="true">{TAMPIL_STATUS[x.status].ikon} </span>{TAMPIL_STATUS[x.status].label}</span>
                    <span>{x.jumlahRumah} rumah · {typeof x.bacaWarga === "number" ? x.bacaWarga : "<5"} HP baca</span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>

      {detail.data && (
        <section className="kartu" aria-label="Kabar yang dikirim">
          <details className="lipat">
            <summary><Ikon nama="dokumen" />Teks resmi kejadian {detail.data.kode}</summary>
            <KotakTeksResmi teks={detail.data.teksResmi} />
          </details>
        </section>
      )}

      {aktif && (
        <section className="kartu baris-ikon" aria-label="Peninjauan distribusi bantuan" style={{ flexWrap: "wrap" }}>
          <span className="ubin"><Ikon nama="pin" ukuran={24} /></span>
          <div style={{ flex: "1 1 220px" }}>
            <strong>Titik bantuan</strong>
            <span className="kecil">Usulan latihan untuk ditinjau. Kejadian baru tidak otomatis berarti bantuan perlu dikirim.</span>
          </div>
          <a className="tombol kedua kecil-t" href="/bpbd/opsi#preview-05d">Tinjau usulan</a>
        </section>
      )}

      {status.data ? (
        <section className="kartu" aria-label="Rekomendasi resmi VAR">
          <details className="lipat">
            <summary><Ikon nama="info" />Rekomendasi resmi VAR · {status.data.gunung.nama} Level {status.data.status.levelAktivitas}</summary>
            <div className="tumpuk">
              <p style={{ margin: 0 }}>Laporan {status.data.varTerakhir.nomorLaporan} · {status.data.varTerakhir.tanggal}{status.data.varTerakhir.periode ? ` · Periode ${status.data.varTerakhir.periode}` : ""}</p>
              <KotakTeksResmi teks={status.data.varTerakhir.rekomendasiResmi} />
              <a href={status.data.tautanSumber} target="_blank" rel="noopener noreferrer">Periksa laporan di MAGMA Indonesia</a>
              <Atribusi atribusi={status.data.atribusi} />
            </div>
          </details>
        </section>
      ) : (
        <p className="kecil" style={{ margin: 0 }}>{status.galat?.status === 404 ? "Status terkini dari MAGMA belum tersedia di server ini." : status.galat?.pesan ?? "Memuat status MAGMA…"}</p>
      )}

      {sms.data?.mode !== "gateway" && aktif && (
        <section className="kartu" aria-label="SMS cadangan">
          <details className="lipat">
            <summary><Ikon nama="pesan" />SMS cadangan (contoh, tidak keluar ke HP){sms.data?.sms.length ? ` · ${sms.data.sms.length}` : ""}</summary>
            <div className="tumpuk">
              {sms.data?.sms.length === 0 && <p className="kecil" style={{ margin: 0 }}>Belum ada SMS. Tekan “Kirim kabar ke dusun”.</p>}
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {[...new Set(sms.data?.sms.map((m) => m.dusunKode).filter(Boolean))].map((d) => (
                  <span key={d} className="chip">
                    {namaDusun.get(d!) ?? d}
                    <button type="button" style={{ minHeight: 36 }} onClick={() => aksi(() => kirim("/api/simulasi/balas", { kejadianId: aktif.id, dusunKode: d, jenis: "YA" }), `Balasan YA dari ${namaDusun.get(d!) ?? d}`, "balas", `YA ${d}`)}>Balas YA</button>
                    <button type="button" style={{ minHeight: 36 }} onClick={() => aksi(() => kirim("/api/simulasi/balas", { kejadianId: aktif.id, dusunKode: d, jenis: "SUDAH" }), `Balasan SUDAH dari ${namaDusun.get(d!) ?? d}`, "balas", `SUDAH ${d}`)}>Balas SUDAH</button>
                  </span>
                ))}
              </div>
              {sms.data?.sms.map((m, i) => (
                <details key={i}>
                  <summary>{(m.dusunKode && namaDusun.get(m.dusunKode)) ?? m.dusunKode} · ke {m.ke} · {jamWib(m.waktu)}</summary>
                  <div className="pratinjau" style={{ marginTop: 8 }}>{m.teks}</div>
                </details>
              ))}
            </div>
          </details>
        </section>
      )}

      {(() => {
        const d = f.find((x) => x.kode === pilih);
        return d && (
          <RincianDusun
            d={d} lini={detail.data?.lini ?? []} kini={kini} kejadian={detail.data?.kode} kejadianId={aktif?.id} simulasi={detail.data?.status === "SIMULASI"}
            onPetugas={() => aksi(() => kirim(`/api/kejadian/${aktif!.id}/dusun/${d.kode}/petugas-dikirim`), `Petugas dikirim ke ${d.nama}.`)}
            onTutup={() => setPilih(null)}
          />
        );
      })()}

      <section className="kartu tumpuk" aria-labelledby="lini">
        <h2 id="lini">Lini waktu {detail.data?.kode}</h2>
        <ol className="lini">
          {detail.data?.lini.filter((l) => l.jenis !== "SMS_SIMULASI").map((l, i) => (
            <li key={i}>
              <time>{jamWib(l.waktu)}</time>
              <span>{LINI[l.jenis] ?? l.jenis.replace(/_/g, " ").toLowerCase()}{l.dusun ? ` · ${namaDusun.get(l.dusun) ?? l.dusun}` : ""}</span>
            </li>
          ))}
        </ol>
      </section>
    </Dasbor>
  );
}
