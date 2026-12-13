"use client";

import Link from "next/link";
import { Dasbor } from "@/components/Dasbor";
import { PetaTerdampak } from "@/components/PetaTerdampak";
import { alasanPrioritas, type BahanPrioritas } from "@/lib/prioritas";
import { LABEL_KATEGORI, type KategoriBantuanKode } from "@/lib/schema";
import { useData } from "@/lib/useData";

type Baris = BahanPrioritas & { nama: string; lat: number; lng: number; labelKrb: string | null; diAreaCap: boolean; terdaftar: number };
type Statistik = { dusun: Baris[]; perKategori: { kategori: KategoriBantuanKode; jumlahPaket: number }[]; ruasTutup: number };

export default function HalamanStatistik() {
  const { data, galat } = useData<Statistik>("/api/statistik", 60);
  const d = data?.dusun ?? [];
  const jumlah = (ambil: (x: Baris) => number) => d.reduce((a, x) => a + ambil(x), 0);
  const terdaftar = jumlah((x) => x.terdaftar);
  const terbanyak = Math.max(1, ...(data?.perKategori.map((k) => k.jumlahPaket) ?? []));
  const angka: [string, string, string][] = [
    ["Dusun sudah menerima bantuan", `${d.filter((x) => x.paketTiba > 0).length} / ${d.length}`, "dihitung dari paket yang sudah dikonfirmasi"],
    ["Paket sudah tiba", String(jumlah((x) => x.paketTiba)), `${jumlah((x) => x.paketMenunggu)} paket menunggu konfirmasi · ${jumlah((x) => x.jumlahRumah)} rumah`],
    ["Permintaan tolong aktif", String(jumlah((x) => x.tolong)), "24 jam terakhir"],
    ["Warga belum lapor", `${jumlah((x) => x.belumLapor)} / ${terdaftar}`, "dari warga yang terdaftar di aplikasi"],
    ["Ruas jalan ditutup", String(data?.ruasTutup ?? 0), "menurut catatan petugas"],
  ];

  return (
    <Dasbor judul="Statistik & prioritas">
      {!data ? <p className="kartu">{galat?.pesan ?? "Memuat…"}</p> : (
        <>
          <div className="petak-angka">
            {angka.map(([label, nilai, catatan]) => (
              <article key={label} className="kartu">
                <span className="kecil">{label}</span>
                <strong>{nilai}</strong>
                <span className="kecil">{catatan}</span>
              </article>
            ))}
          </div>

          <section className="kartu tumpuk" aria-labelledby="judul-prioritas">
            <h2 id="judul-prioritas">Prioritas penerima bantuan</h2>
            <p className="kecil" style={{ margin: 0 }}>Urutannya: yang minta tolong dulu, lalu paket per rumah paling sedikit, lalu warga belum lapor terbanyak. Tidak memakai status gunung. Keputusan tetap di BPBD.</p>
            <ol className="daftar-prioritas">
              {d.map((x, i) => (
                <li key={x.kode}>
                  <b>{i + 1}</b>
                  <div>
                    <strong>{x.nama}</strong>
                    <span className="kecil">{alasanPrioritas(x).join(" · ")}</span>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section className="kartu tumpuk" aria-labelledby="judul-wilayah">
            <h2 id="judul-wilayah">Pemetaan wilayah terdampak</h2>
            <PetaTerdampak dusun={d} />
            <div style={{ overflowX: "auto" }}>
              <table className="tabel-wilayah">
                <thead><tr><th>Dusun</th><th>Zona di titik dusun (MAGMA)</th><th>Area pesan CAP</th></tr></thead>
                <tbody>
                  {d.map((x) => (
                    <tr key={x.kode}>
                      <td>{x.nama}</td>
                      <td>{x.labelKrb || "Tidak ada data. Bukan berarti aman."}</td>
                      <td>{x.diAreaCap ? "Tercantum" : "Tidak tercantum"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="kartu tumpuk" aria-labelledby="judul-kategori">
            <h2 id="judul-kategori">Paket tiba per jenis bantuan</h2>
            {data.perKategori.length === 0 && <span>Belum ada paket yang dikonfirmasi tiba.</span>}
            {data.perKategori.map((k) => (
              <div key={k.kategori} style={{ display: "grid", gap: 4 }}>
                <div style={{ display: "flex", justifyContent: "space-between" }}><span>{LABEL_KATEGORI[k.kategori]}</span><b>{k.jumlahPaket}</b></div>
                <div className="batang" aria-hidden="true"><span style={{ width: `${(k.jumlahPaket / terbanyak) * 100}%` }} /></div>
              </div>
            ))}
          </section>

          <p className="kecil">Aksesibilitas jalan dan alternatif titik distribusi ada di <Link className="tautan" href="/bpbd/opsi">Titik bantuan</Link>.</p>
        </>
      )}
    </Dasbor>
  );
}
