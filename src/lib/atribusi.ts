import "server-only";
import type { AtribusiT } from "./schema";

const SEGAR_MENIT = 10;

/** Tanpa arsip VAR, teks replay berasal dari siaran pers ESDM, bukan dari API MAGMA. */
export const sumberTeks = (sumber?: string) =>
  sumber?.startsWith("simulasi-rilis:") ? "Siaran pers Kementerian ESDM (PVMBG)" : sumber === "latihan" || sumber === "uji" ? "Latihan CALDERA (bukan data MAGMA)" : "MAGMA Indonesia, PVMBG";

export function bangunAtribusi(o: { waktuData: Date | string; diambilPada?: Date | string; simulasi: boolean; segarSampai?: Date | string; tanggalAsliData?: string | null }): AtribusiT {
  const waktu = new Date(o.waktuData).toISOString();
  const ambil = new Date(o.diambilPada ?? Date.now()).toISOString();
  const segar = o.simulasi ? true : o.segarSampai ? new Date(o.segarSampai).getTime() > Date.now() : Date.now() - new Date(o.waktuData).getTime() < SEGAR_MENIT * 60_000;
  return { sumber: sumberTeks(), waktuData: waktu, diambilPada: ambil, keterangan: "CALDERA bukan kanal peringatan resmi PVMBG", segar, simulasi: o.simulasi, ...(o.tanggalAsliData ? { tanggalAsliData: o.tanggalAsliData } : {}) };
}
