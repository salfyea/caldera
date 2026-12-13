import Link from "next/link";
import { TombolCari } from "@/components/TombolCari";

/** Kartu di halaman warga. Mengungsi tetap nomor satu; ini untuk yang belum bisa sampai. */
export function KartuCari({ kodeDusun, adaKabar }: { kodeDusun: string; adaKabar: boolean }) {
  return (
    <section className="urut kartu" style={{ order: 4 }} aria-labelledby="judul-cari">
      <h2 id="judul-cari" className="judul-kolom">{adaKabar ? "Tidak bisa sampai titik kumpul?" : "Siapkan sebelum dibutuhkan"}</h2>
      <p style={{ margin: 0 }}>
        {adaKabar
          ? "Utamakan tetap pergi ke titik kumpul. Kalau terjebak, nyalakan sinyal Bluetooth supaya tim di dekatmu bisa menemukanmu, walau tanpa sinyal seluler."
          : "Pasang aplikasi CALDERA sekarang, supaya saat sinyal hilang tim di dekatmu tetap bisa menemukanmu lewat Bluetooth."}
      </p>
      {adaKabar && <TombolCari kodeDusun={kodeDusun} />}
      <Link className="tombol kedua" href={`/cari?dusun=${kodeDusun}`}>Cara kerja dan cara pasang</Link>
      <span className="kecil">Prototipe · aplikasi Android terpisah · jarak dekat saja</span>
    </section>
  );
}
