import type { AtribusiT } from "@/lib/schema";
import { jamWib } from "@/lib/waktu";

/** SAAT-04: sumber, waktu, keterangan; badge bila data lama. */
export function Atribusi({ atribusi }: { atribusi: AtribusiT }) {
  return (
    <p className="atribusi">
      Sumber: {atribusi.sumber} · {jamWib(atribusi.waktuData)} · {atribusi.keterangan}
      {!atribusi.segar && (
        <>
          <br />
          <span className="badge" role="status">
            Data terakhir pukul {jamWib(atribusi.waktuData).replace(" WIB", "")} WIB, belum diperbarui
          </span>
        </>
      )}
    </p>
  );
}
