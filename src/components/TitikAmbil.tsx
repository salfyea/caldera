import type { Warga } from "@/lib/useWarga";
import { Sapa } from "@/components/Sapa";
import { jamWib } from "@/lib/waktu";
import { ChipKategori } from "./ChipKategori";

const STATUS_DISTRIBUSI = {
  DISIAPKAN: "Disiapkan",
  TERSEDIA: "Tersedia",
  HABIS: "Habis",
  SELESAI: "Selesai",
} as const;

/** PASCA-06: hanya titik yang sudah dikonfirmasi petugas desa. Tanpa Google Maps, tanpa kata "aman". */
export function TitikAmbil({ titik }: { titik: Warga["titikAmbil"] }) {
  return (
    <section className="tumpuk" aria-labelledby="judul-ambil">
      <h2 id="judul-ambil" className="judul-kolom">Titik ambil dan jadwal</h2>
      {titik.length === 0 ? (
        <Sapa pose="bantuan">Belum ada titik ambil yang dikonfirmasi petugas desa.</Sapa>
      ) : (
        titik.map((t) => (
          <article key={t.id} className="tiket">
            <div className="tiket-isi">
            <strong>{t.nama}</strong>
            <span>Jadwal: {t.jadwal}</span>
            {t.statusDistribusi && <span>Status: {STATUS_DISTRIBUSI[t.statusDistribusi]}</span>}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {t.jenisBantuan.map((k) => (
                <ChipKategori key={k} kode={k} />
              ))}
            </div>
            <span className="kecil">Dikonfirmasi pukul {jamWib(t.dikonfirmasiPada)}</span>
            </div>
            <div className="tiket-sobek" aria-hidden="true" />
            <div className="tiket-isi">
            <a className="tombol kedua" href={`https://www.openstreetmap.org/?mlat=${t.lat}&mlon=${t.lng}#map=17/${t.lat}/${t.lng}`} target="_blank" rel="noopener noreferrer">
              Buka di peta
            </a>
            <a className="kecil" href={`geo:${t.lat},${t.lng}`}>Buka di aplikasi peta di HP</a>
            </div>
          </article>
        ))
      )}
    </section>
  );
}
