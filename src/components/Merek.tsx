/* eslint-disable @next/next/no-img-element */

export function Merek({ ukuran = 20 }: { ukuran?: number }) {
  return (
    <span className="merek" style={{ color: "inherit" }}>
      <svg aria-hidden="true" width={ukuran} height={ukuran} viewBox="0 0 26 26" fill="currentColor">
        <ellipse cx="13" cy="5.6" rx="3.3" ry="5" /><ellipse cx="13" cy="20.4" rx="3.3" ry="5" />
        <ellipse cx="5.6" cy="13" rx="5" ry="3.3" /><ellipse cx="20.4" cy="13" rx="5" ry="3.3" />
      </svg>
      CALDERA
    </span>
  );
}

export type Pose = "melambai" | "waspada" | "tanda-terima" | "toa" | "bantuan" | "menunggu" | "senang" | "santai" | "tidur" | "maaf";

/** Maskot. Tidak pernah dipakai untuk menggambarkan status gunung. */
export function Kenti({ pose, ukuran = 120, className, alt = "" }: { pose: Pose; ukuran?: number; className?: string; alt?: string }) {
  return <img src={`/kenti/${pose}.svg`} alt={alt} width={ukuran} height={ukuran} className={className} style={{ flex: "none" }} />;
}

/** Kepala halaman HP (kepala dusun dan warga). */
export function Kepala({ atas, judul, kanan }: { atas?: string; judul: string; kanan?: React.ReactNode }) {
  return (
    <header className="kepala">
      <div>
        <div style={{ display: "grid", gap: 4, minWidth: 0 }}>
          <Merek />
          <span className="titik12" aria-hidden="true">{Array.from({ length: 12 }, (_, i) => <i key={i} />)}</span>
          {atas && <span className="label">{atas}</span>}
          <h1>{judul}</h1>
        </div>
        {kanan}
      </div>
    </header>
  );
}
