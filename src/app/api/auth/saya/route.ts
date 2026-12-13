import { cekPeran } from "@/lib/auth/akses";
import { api, ok } from "@/lib/http";
import { bacaSnapshotVar } from "@/lib/magma/snapshot";

export const GET = api(async (req) => {
  const s = await cekPeran(req, ["R1", "R2", "R3", "R6"]);
  // Mode arsip tanpa berkas arsip (situs publik) berarti Laporan VAR tidak bisa disajikan.
  const adaVar = !process.env.MAGMA_OFFLINE_SNAPSHOT || !!(await bacaSnapshotVar().catch(() => null));
  return ok({ id: s.id, peran: s.peran, nama: s.nama, adaVar });
});
