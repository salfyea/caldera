import Link from "next/link";
import { KotakNotifikasi } from "@/components/KotakNotifikasi";
import { PreferensiNotifikasi } from "@/components/PreferensiNotifikasi";
export default async function Page({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params; const p = `/api/kades/${encodeURIComponent(token)}`;
  return <main className="halaman tumpuk"><Link href={`/k/${token}`}>← Kembali</Link><h1>Kabar & notifikasi</h1><KotakNotifikasi endpoint={`${p}/notifikasi`} pushEndpoint={`${p}/push`} /><PreferensiNotifikasi endpoint={`${p}/preferensi`} /></main>;
}
