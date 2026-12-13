import { jamWib } from "@/lib/waktu";
import StatusMark from "./rb/StatusMark";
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
        <Kenti pose={t.pose} ukuran={48} />
        <div style={{ display: "grid", gap: 2 }}>
          <b style={{ fontSize: 17, lineHeight: 1.25 }}>{t.judul}</b>
          <span className="kecil">{status === "BELUM" ? <>Masuk {jamWib(masuk)} · Kode <span className="kode">{kode}</span></> : t.teks}</span>
        </div>
      </div>
      {/* Status Mark (React Bits): langkah berikutnya berputar, yang selesai dicentang. Warna = status tanda terima. */}
      <ol className="jejak-tanda" aria-label="Jejak tanda terima">
        <li><StatusMark status="done" size={22} strokeWidth={2.2} label="Kabar masuk" fontSize={15} strike={false} /></li>
        <li><StatusMark status={terima ? "done" : "running"} size={22} strokeWidth={2.2} label="Sudah terima" fontSize={15} strike={false} doneColor="#c8955f" /></li>
        <li><StatusMark status={umum ? "done" : terima ? "running" : "pending"} size={22} strokeWidth={2.2} label="Sudah diumumkan" fontSize={15} strike={false} doneColor="#3d2b1f" /></li>
      </ol>
    </section>
  );
}
