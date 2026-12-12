import { jamWib } from "../waktu";

/** Format A9.4. Teks resmi TIDAK dipotong. */
export function formatSmsKejadian(o: {
  kode: string;
  teksResmi: string;
  waktuData: Date | string;
  status: "ACTUAL" | "EXERCISE" | "SIMULASI";
  sumber?: string;
  tautan: string;
}): string {
  const awalan = o.status === "SIMULASI" ? "SIMULASI, BUKAN STATUS RESMI " : o.status === "EXERCISE" ? "UJI " : "";
  return `${awalan}[CALDERA] ${o.kode}\n${o.teksResmi}\nSumber: ${o.sumber ?? "MAGMA Indonesia, PVMBG"}, ${jamWib(o.waktuData)}. CALDERA bukan kanal peringatan resmi PVMBG. Balas YA ${o.kode} kalau sudah terima, SUDAH ${o.kode} kalau sudah diumumkan. ${o.tautan}`;
}

export function formatSmsUji(kode: string): string {
  return `UJI [CALDERA] ${kode} Ini pesan uji. Balas YA ${kode} kalau sudah terima.`;
}
