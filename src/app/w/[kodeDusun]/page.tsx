import { WargaHalaman } from "./WargaHalaman";
import type { Metadata } from "next";

export async function generateMetadata({ params }: { params: Promise<{ kodeDusun: string }> }): Promise<Metadata> {
  const { kodeDusun } = await params;
  return { title: "Kabar Warga | CALDERA", manifest: `/api/manifest/warga/${encodeURIComponent(kodeDusun)}` };
}

export default async function Page({ params }: { params: Promise<{ kodeDusun: string }> }) {
  const { kodeDusun } = await params;
  return <WargaHalaman kodeDusun={kodeDusun} />;
}
