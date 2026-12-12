import "server-only";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { bacaHasilVar, bacaVarTerbaru } from "./var";

/** Arsip VAR yang sudah diunduh tim. Mode ini sama sekali tidak meminta data ke MAGMA. */
export async function bacaSnapshotVar() {
  const configured = process.env.MAGMA_OFFLINE_SNAPSHOT;
  if (!configured) return null;
  const lokasi = path.resolve(process.cwd(), configured);
  // Arsip privat tidak ikut ter-deploy ke Vercel; di sana anggap tidak ada, jangan gagal.
  const info = await stat(lokasi).catch((e: NodeJS.ErrnoException) => {
    if (process.env.VERCEL && e.code === "ENOENT") return null;
    throw e;
  });
  if (!info) return null;
  if (!info.isFile() || info.size > 5_000_000) throw new Error("Berkas snapshot VAR tidak valid");
  const data: unknown = JSON.parse(await readFile(lokasi, "utf8"));
  // Validasi bentuk dan rekomendasi sebelum diizinkan masuk alur produk.
  bacaHasilVar(data, process.env.MAGMA_KODE_GUNUNG || "SMR");
  return { data, diambilPada: info.mtime };
}

export async function laporanSnapshotTerbaru() {
  const snapshot = await bacaSnapshotVar();
  if (!snapshot) return null;
  const laporan = bacaVarTerbaru(snapshot.data, process.env.MAGMA_KODE_GUNUNG || "SMR");
  return laporan ? { ...snapshot, laporan } : null;
}
