import { jamWib } from "@/lib/waktu";
import { Ikon } from "./Ikon";
import { Kenti } from "./Merek";

export type TandaSaya = "BELUM" | "DITERIMA" | "DIUMUMKAN";

const TAMPIL: Record<TandaSaya, { pose: "waspada" | "tanda-terima"; judul: string; teks: string }> = {
  BELUM: { pose: "waspada", judul: "Ada kabar resmi baru", teks: "Belum ada tanda dari Anda." },
  DITERIMA: { pose: "tanda-terima", judul: "Tanda terima tercatat", teks: "Sekarang umumkan ke warga, lalu tekan tombol kedua." },
  DIUMUMKAN: { pose: "tanda-terima", judul: "Sudah diumumkan", teks: "Terima kasih. BPBD sudah melihat tanda ini." },
};

export function KartuStatusSaya({ status, masuk, kode }: { status: TandaSaya; masuk: string; kode: string }) {
  const t = TAMPIL[status];
  const terima = status !== "BELUM";
  const umum = status === "DIUMUMKAN";
  return (
    <section className="kartu tumpuk" role="status">
      <div key={status} className="naik-anim" style={{ display: "flex", gap: 12, alignItems: "center" }}>
        <Kenti pose={t.pose} ukuran={60} />
        <div style={{ display: "grid", gap: 2 }}>
          <b style={{ fontSize: 19, lineHeight: 1.25 }}>{t.judul}</b>
          <span className="bantu" style={{ fontSize: 15 }}>{status === "BELUM" ? <>Masuk {jamWib(masuk)} · Kode <span className="kode">{kode}</span></> : t.teks}</span>
        </div>
      </div>
      <ol className="jejak" aria-label="Jejak tanda terima">
        <li className="masuk"><span className="titik"><Ikon nama="pesan" ukuran={18} /></span><span>Kabar masuk</span></li>
        <li className={terima ? "terima" : ""}><span className="titik">{terima && <Ikon nama="centang" tebal={3} />}</span><span>Sudah terima</span></li>
        <li className={umum ? "umum" : ""}><span className="titik">{umum && <Ikon nama="centang2" ukuran={22} tebal={2.600} />}</span><span>Sudah diumumkan</span></li>
      </ol>
    </section>
  );
}
