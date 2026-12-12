import Link from "next/link";
import { KotakNotifikasi } from "@/components/KotakNotifikasi";
export default async function Page({ params }: { params: Promise<{ kodeDusun: string }> }) {
  const { kodeDusun } = await params; const p = `/api/warga/${encodeURIComponent(kodeDusun)}`;
  return <main className="halaman tumpuk"><Link href={`/w/${kodeDusun}`}>← Kembali</Link><h1>Kabar & notifikasi</h1><KotakNotifikasi endpoint={`${p}/notifikasi`} pushEndpoint={`${p}/push`} bacaSaja /></main>;
}
