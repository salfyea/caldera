import Link from "next/link";
import { Kenti, Kepala } from "@/components/Merek";
import { Sapa } from "@/components/Sapa";
import { KotakNotifikasi } from "@/components/KotakNotifikasi";
export default async function Page({ params }: { params: Promise<{ kodeDusun: string }> }) {
  const { kodeDusun } = await params; const p = `/api/warga/${encodeURIComponent(kodeDusun)}`;
  return (
    <>
      <Kepala lebar atas="Kabar" judul="Kabar & notifikasi" kanan={<Kenti pose="toa" ukuran={64} />} />
      <main className="halaman-peran">
        <div className="kolom-utama">
          <div className="urut"><Link className="tautan-kecil" href={`/w/${kodeDusun}`}>← Kembali</Link></div>
          <div className="urut"><KotakNotifikasi endpoint={`${p}/notifikasi`} pushEndpoint={`${p}/push`} bacaSaja /></div>
        </div>
        <div className="kolom-samping"><div className="urut"><Sapa pose="melambai">Notifikasi butuh internet. Tetap perhatikan sirene, kentongan, dan arahan petugas.</Sapa></div></div>
      </main>
    </>
  );
}
