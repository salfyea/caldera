import type { AtribusiT } from "@/lib/schema";
import { jamWib, tanggalPanjang } from "@/lib/waktu";
import { Ikon } from "./Ikon";

/** SAAT-04: asal data, sumber, waktu, keterangan; badge bila data lama. Data simulasi selalu ditandai "Replay data historis". */
export function Atribusi({ atribusi }: { atribusi: AtribusiT }) {
  const asal = atribusi.simulasi ? `Replay data historis${atribusi.tanggalAsliData ? ` ${tanggalPanjang(atribusi.tanggalAsliData)}` : ""} · ` : "";
  return (
    <div style={{ display: "grid", gap: 6, justifyItems: "start" }}>
      <p className="atribusi">
        <Ikon nama="info" ukuran={16} />
        <span>{asal}Sumber: {atribusi.sumber} · {jamWib(atribusi.waktuData)} · {atribusi.keterangan}</span>
      </p>
      {!atribusi.segar && (
        <span className="badge" role="status">
          <Ikon nama="jam" ukuran={14} />
          Data terakhir pukul {jamWib(atribusi.waktuData)}, belum diperbarui
        </span>
      )}
    </div>
  );
}
