import { Kenti, Kepala } from "@/components/Merek";

export default function Beranda() {
  return (
    <>
      <Kepala judul="Kabar sampai ke dusun" />
      <main className="halaman tengah" style={{ paddingTop: 24 }}>
        <Kenti pose="melambai" ukuran={200} className="naik-anim" alt="Kenti melambai" />
        <p className="kartu">Buka tautan dari SMS (kepala dusun) atau dari grup dusun (warga).</p>
        <p className="kecil">CALDERA bukan kanal peringatan resmi PVMBG.</p>
      </main>
    </>
  );
}
