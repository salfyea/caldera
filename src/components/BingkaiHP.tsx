import type { ReactNode } from "react";

/**
 * Bingkai HP yang digambar dengan CSS (tanpa gambar perangkat bermerek). Radius bersarang:
 * badan 46, layar 46 - 10 = 36. Isi layar di-scroll sendiri kalau lebih tinggi.
 */
export function BingkaiHP({ jam = "10.01", children, label }: { jam?: string; children: ReactNode; label?: string }) {
  return (
    <figure className="hp" aria-label={label}>
      <span className="hp-tombol hp-tombol-kiri" aria-hidden="true" />
      <span className="hp-tombol hp-tombol-kanan" aria-hidden="true" />
      <div className="hp-layar">
        <div className="hp-status" aria-hidden="true">
          <span className="kode">{jam}</span>
          <span className="hp-pulau" />
          <span className="hp-sinyal">
            <i /><i /><i /><i />
            <b />
          </span>
        </div>
        <div className="hp-isi">{children}</div>
        <span className="hp-garis-rumah" aria-hidden="true" />
      </div>
    </figure>
  );
}
