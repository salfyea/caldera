/* eslint-disable @next/next/no-img-element */

import logo from "../../public/logo.svg";

export function Merek({ ukuran = 20 }: { ukuran?: number }) {
  return (
    <span className="merek" style={{ color: "inherit" }}>
      <img src={logo.src} alt="" width={ukuran + 6} height={ukuran + 6} style={{ flex: "none" }} />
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
export function Kepala({ atas, judul, kanan, lebar = false }: { atas?: string; judul: string; kanan?: React.ReactNode; lebar?: boolean }) {
  return (
    <header className={`kepala${lebar ? " kepala-lebar" : ""}`}>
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
