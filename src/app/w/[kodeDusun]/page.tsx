import { WargaHalaman } from "./WargaHalaman";

export default async function Page({ params }: { params: Promise<{ kodeDusun: string }> }) {
  const { kodeDusun } = await params;
  return <WargaHalaman kodeDusun={kodeDusun} />;
}
