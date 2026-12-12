import { LABEL_KATEGORI, type KategoriBantuanKode } from "@/lib/schema";
import { Ikon, type NamaIkon } from "./Ikon";

export const IKON_KATEGORI: Record<KategoriBantuanKode, NamaIkon> = {
  PANGAN: "nasi",
  AIR_BERSIH: "air",
  OBAT_KESEHATAN: "obat",
  SELIMUT_PAKAIAN: "selimut",
  TERPAL_TENDA: "tenda",
  MASKER: "masker",
  KEBERSIHAN: "sabun",
  LAINNYA: "kotak",
};

/** Warga hanya melihat label kategori, tanpa angka stok. */
export function ChipKategori({ kode, jumlah }: { kode: KategoriBantuanKode; jumlah?: number }) {
  return (
    <span className="chip">
      <Ikon nama={IKON_KATEGORI[kode]} ukuran={16} />
      {LABEL_KATEGORI[kode]}
      {jumlah !== undefined && <strong>· {jumlah}</strong>}
    </span>
  );
}
