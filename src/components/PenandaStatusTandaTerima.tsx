import type { StatusTandaT } from "@/lib/schema";

export const TAMPIL_STATUS: Record<StatusTandaT, { ikon: string; label: string; latar: string; gradasi: string; warna: string; kelas: string }> = {
  BELUM_DIKIRIM: { ikon: "○", label: "Belum menjawab", latar: "#A8A096", gradasi: "var(--g-belum)", warna: "#2A211C", kelas: "st-belum" },
  DITERIMA: { ikon: "✓", label: "Diterima", latar: "#C8955F", gradasi: "var(--g-terima)", warna: "#2A1A0D", kelas: "st-terima" },
  DIUMUMKAN: { ikon: "✓✓", label: "Diumumkan", latar: "#3D2B1F", gradasi: "var(--g-umum)", warna: "#FFFFFF", kelas: "st-umum" },
  DIAM: { ikon: "!", label: "Diam", latar: "#8E2A5E", gradasi: "var(--g-diam)", warna: "#FFFFFF", kelas: "st-diam" },
};

/** Warna + ikon + label (tidak mengandalkan warna saja). */
export function PenandaStatusTandaTerima({ status }: { status: StatusTandaT }) {
  const t = TAMPIL_STATUS[status];
  return (
    <span className={`st ${t.kelas}`}>
      <span className="st-bulat" aria-hidden="true">{t.ikon}</span>
      {t.label}
    </span>
  );
}

export function LegendaPetaDiam() {
  return (
    <div className="kartu" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "10px 16px" }}>
      <strong style={{ fontSize: 14 }}>Warna ini status tanda terima, bukan status gunung</strong>
      {(Object.keys(TAMPIL_STATUS) as StatusTandaT[]).map((s) => (
        <PenandaStatusTandaTerima key={s} status={s} />
      ))}
    </div>
  );
}
