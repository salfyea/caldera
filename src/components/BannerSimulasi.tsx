import { tanggalPendek } from "@/lib/waktu";

export function BannerSimulasi({
  simulasi,
  tanggalAsliData,
}: {
  simulasi: boolean;
  tanggalAsliData?: string;
}) {
  if (!simulasi) return null;
  return (
    <div className="pita-simulasi" role="status">
      SIMULASI, BUKAN STATUS RESMI
      {tanggalAsliData ? ` · data asli tanggal ${tanggalPendek(tanggalAsliData)}` : ""}
    </div>
  );
}
