/** Teks resmi PVMBG tampil apa adanya (pre-wrap, tanpa sanitasi kata, HTML tampil sebagai teks). */
export function KotakTeksResmi({ teks }: { teks: string }) {
  return (
    <section className="kotak-resmi" aria-label="Teks resmi PVMBG">
      <h2>Teks resmi PVMBG (tidak diubah)</h2>
      <div className="isi">{teks}</div>
    </section>
  );
}
