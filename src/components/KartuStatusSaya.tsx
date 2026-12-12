export type TandaSaya = "BELUM" | "DITERIMA" | "DIUMUMKAN";

const TAMPIL: Record<TandaSaya, { ikon: string; teks: string; latar: string; warna: string }> = {
  BELUM: { ikon: "○", teks: "Belum ada tanda dari Anda", latar: "#9CA3AF", warna: "#111827" },
  DITERIMA: { ikon: "✓", teks: "Anda sudah menerima kabar ini", latar: "#60A5FA", warna: "#0B1F44" },
  DIUMUMKAN: { ikon: "✓✓", teks: "Anda sudah mengumumkan kabar ini", latar: "#1E3A8A", warna: "#FFFFFF" },
};

export function KartuStatusSaya({ status }: { status: TandaSaya }) {
  const t = TAMPIL[status];
  return (
    <div className="kartu status-saya" role="status">
      <div className="lingkar" style={{ background: t.latar, color: t.warna }} aria-hidden="true">
        {t.ikon}
      </div>
      <strong>{t.teks}</strong>
    </div>
  );
}
