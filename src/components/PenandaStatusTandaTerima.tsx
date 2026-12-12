import type { StatusTandaT } from "@/lib/schema";

export const TAMPIL_STATUS: Record<StatusTandaT, { ikon: string; label: string; latar: string; warna: string }> = {
  BELUM_DIKIRIM: { ikon: "○", label: "Belum dikirim", latar: "#9CA3AF", warna: "#111827" },
  DITERIMA: { ikon: "✓", label: "Diterima", latar: "#60A5FA", warna: "#0B1F44" },
  DIUMUMKAN: { ikon: "✓✓", label: "Diumumkan", latar: "#1E3A8A", warna: "#FFFFFF" },
  DIAM: { ikon: "!", label: "Diam", latar: "#7C3AED", warna: "#FFFFFF" },
};

/** Warna + ikon + label (tidak mengandalkan warna saja). */
export function PenandaStatusTandaTerima({ status }: { status: StatusTandaT }) {
  const t = TAMPIL_STATUS[status];
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "2px 10px", borderRadius: 999, background: t.latar, color: t.warna, fontWeight: 700, fontSize: 14 }}>
      <span aria-hidden="true">{t.ikon}</span>
      {t.label}
    </span>
  );
}

export function LegendaPetaDiam() {
  return (
    <div className="kartu tumpuk">
      <strong>Warna ini status tanda terima, bukan status gunung</strong>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {(Object.keys(TAMPIL_STATUS) as StatusTandaT[]).map((s) => (
          <PenandaStatusTandaTerima key={s} status={s} />
        ))}
      </div>
    </div>
  );
}
