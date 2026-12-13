"use client";

import { Jendela } from "@/components/Jendela";
import { PenandaStatusTandaTerima, TAMPIL_STATUS } from "@/components/PenandaStatusTandaTerima";
import { TombolBesar } from "@/components/TombolBesar";
import { TombolWaKades } from "@/components/TombolWaKades";
import { teksZonaKrb } from "@/lib/krb";
import { lamanya, rincianDusun, type Baris, type StatusDusun } from "@/lib/rincianDusun";
import { jamWib } from "@/lib/waktu";

export type DataDusun = {
  kode: string; nama: string; status: StatusDusun; urutanKirim: number; diAreaCap: boolean; labelKrb: string;
  jumlahRumah: number; bacaWarga: number | string; isianManual: number; perluDidatangi: boolean; petugasDikirim?: boolean;
};

const BATAS_MS = 6 * 60_000;

export function RincianDusun({ d, lini, kini, kejadian, kejadianId, simulasi, onPetugas, onTutup }: {
  d: DataDusun; lini: Baris[]; kini: number; kejadian?: string; kejadianId?: string; simulasi: boolean; onPetugas: () => void; onTutup: () => void;
}) {
  const r = rincianDusun({ kode: d.kode, status: d.status, lini, bacaWarga: d.bacaWarga, petugasDikirim: !!d.petugasDikirim, kini });
  const ms = r.jawabMs ?? r.tungguMs;
  const isi = ms === null ? 0 : Math.min(1, ms / BATAS_MS);
  const angka = ms === null ? "--" : ms < 60_000 ? String(Math.round(ms / 1000)) : String(Math.floor(ms / 60_000));
  const satuan = ms === null ? "belum ada" : ms < 60_000 ? "detik" : "menit";

  return (
    <Jendela
      atas={<><PenandaStatusTandaTerima status={d.status} />{simulasi && <span className="chip">Latihan</span>}</>}
      judul={d.nama}
      sub={kejadian ? `Kejadian ${kejadian} · urutan kirim ke-${d.urutanKirim}` : `Urutan kirim ke-${d.urutanKirim}`}
      onTutup={onTutup}
    >
      <div className="jendela-dua">
        <div className="tumpuk">
          <div className="jendela-meter">
            <div className="cincin" style={{ background: `conic-gradient(${TAMPIL_STATUS[d.status].latar} ${isi * 360}deg, #e9dfce 0)` }}>
              <div><b>{angka}</b><span>{satuan}</span></div>
            </div>
            <div>
              <strong>{r.jawabMs !== null ? "Waktu menjawab" : "Lama menunggu"}</strong>
              <span className="kecil">{ms === null ? "Kabar belum dikirim" : `${lamanya(ms)} · batas diam 6 menit`}</span>
            </div>
          </div>
          <div className="jendela-angka">
            <div><span className="kecil">Rumah</span><b>{d.jumlahRumah}</b></div>
            <div><span className="kecil">HP sudah baca</span><b>{d.bacaWarga}</b></div>
            <div><span className="kecil">Rumah tanpa HP</span><b>{d.isianManual}</b></div>
          </div>
          <h3>Dari kabar ke tanda terima <span className="chip">{r.selesai}/{r.langkah.length} selesai</span></h3>
          <ol className="jendela-langkah">
            {r.langkah.map((l) => (
              <li key={l.nama} data-k={l.keadaan}>
                <span aria-hidden="true">{l.keadaan === "selesai" ? "✓" : l.keadaan === "perlu" ? "!" : "–"}</span>
                <div><b>{l.nama}</b><small>{l.ket}</small></div>
                <time>{l.waktu ? jamWib(l.waktu) : ""}</time>
              </li>
            ))}
          </ol>
        </div>
        <div className="tumpuk">
          <section className="jendela-ringkas">
            <span className="kecil">Ringkasan</span>
            <p>{r.ringkas}</p>
            {d.perluDidatangi && !d.petugasDikirim && <TombolBesar className="kecil-t" style={{ width: "100%" }} onClick={onPetugas}>Catat: petugas dikirim</TombolBesar>}
          </section>
          {kejadianId && <TombolWaKades key={d.kode} url={`/api/kejadian/${encodeURIComponent(kejadianId)}/dusun/${encodeURIComponent(d.kode)}/wa`} />}
          <dl className="jendela-data">
            <div><dt>Zona rawan (MAGMA)</dt><dd>{teksZonaKrb(d.labelKrb)}</dd></div>
            <div><dt>Area pesan CAP</dt><dd>{d.diAreaCap ? "Termasuk" : "Tidak tercantum"}</dd></div>
            <div><dt>Kode dusun</dt><dd className="kode">{d.kode}</dd></div>
            <div><dt>Halaman warga</dt><dd><a href={`/w/${d.kode}?pilih=1`} target="_blank" rel="noopener noreferrer">Buka</a></dd></div>
          </dl>
        </div>
      </div>
    </Jendela>
  );
}
