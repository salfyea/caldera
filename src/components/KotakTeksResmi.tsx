import { Ikon } from "./Ikon";

/** Teks resmi PVMBG tampil apa adanya (pre-wrap, tanpa sanitasi kata, HTML tampil sebagai teks). */
export function KotakTeksResmi({ teks, sha256 }: { teks: string; sha256?: string }) {
  return (
    <section className="resmi" aria-label="Teks resmi PVMBG (tidak diubah)">
      <span className="resmi-tab"><Ikon nama="dokumen" ukuran={14} tebal={2.400} />Teks resmi PVMBG (tidak diubah)</span>
      <div className="resmi-isi">{teks.split("\n").map((baris, i) => <p key={i}>{baris || "\u00a0"}</p>)}</div>
      {sha256 && <div className="resmi-kaki"><span>Kode keutuhan <span className="kode">{sha256.slice(0, 8)}</span></span></div>}
    </section>
  );
}
