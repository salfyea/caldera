import { LABEL_KATEGORI, type KategoriBantuanKode } from "@/lib/schema";

export const IKON_KATEGORI: Record<KategoriBantuanKode, string> = {
  PANGAN: "🍚",
  AIR_BERSIH: "💧",
  OBAT_KESEHATAN: "⛑",
  SELIMUT_PAKAIAN: "🧣",
  TERPAL_TENDA: "⛺",
  MASKER: "😷",
  KEBERSIHAN: "🧼",
  LAINNYA: "📦",
};

/** Warga hanya melihat label kategori, tanpa angka stok. */
export function ChipKategori({ kode, jumlah }: { kode: KategoriBantuanKode; jumlah?: number }) {
  return (
    <span className="chip">
      <span aria-hidden="true">{IKON_KATEGORI[kode]}</span>
      {LABEL_KATEGORI[kode]}
      {jumlah !== undefined && <strong>· {jumlah}</strong>}
    </span>
  );
}
