import Link from "next/link";
import { Kenti, Kepala } from "@/components/Merek";
import { KotakNotifikasi } from "@/components/KotakNotifikasi";
import { PreferensiNotifikasi } from "@/components/PreferensiNotifikasi";
export default async function Page({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params; const p = `/api/kades/${encodeURIComponent(token)}`;
  return (
    <>
      <Kepala lebar atas="Kabar" judul="Kabar & notifikasi" kanan={<Kenti pose="toa" ukuran={64} />} />
      <main className="halaman-peran">
        <div className="kolom-utama">
          <div className="urut"><Link className="tautan-kecil" href={`/k/${token}`}>← Kembali</Link></div>
          <div className="urut"><KotakNotifikasi endpoint={`${p}/notifikasi`} pushEndpoint={`${p}/push`} /></div>
        </div>
        <div className="kolom-samping"><div className="urut"><PreferensiNotifikasi endpoint={`${p}/preferensi`} /></div></div>
      </main>
    </>
  );
}
