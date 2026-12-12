import Link from "next/link";
import { Kenti, Kepala } from "@/components/Merek";

export default function Beranda() {
  return (
    <>
      <Kepala judul="Kabar sampai ke dusun" />
      <main className="halaman tengah" style={{ paddingTop: 24 }}>
        <Kenti pose="melambai" ukuran={200} className="naik-anim" alt="Kenti melambai" />
        <p className="kartu">Kepala dusun membuka tautan dari petugas. Warga mulai dari tombol di bawah.</p>
        <Link className="tombol utama" href="/mulai">Saya warga</Link>
        <p className="kecil">CALDERA bukan kanal peringatan resmi PVMBG.</p>
      </main>
    </>
  );
}
