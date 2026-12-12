import { cekPeran } from "@/lib/auth/akses";
import { bangunAtribusi } from "@/lib/atribusi";
import { api, GalatServer, ok } from "@/lib/http";
import { bacaCache } from "@/lib/magma/cache";
import { ekstrakStatus } from "@/lib/magma/ekstrak";

/** SAAT-13: status resmi + VAR terakhir dari cache, apa adanya. */
export const GET = api(async (req) => {
  await cekPeran(req, ["R1", "R2", "R3", "R6"]);
  const st = await bacaCache("statusDate");
  const gunung = process.env.MAGMA_GUNUNG_DEMO || "Semeru";
  const ts = st && ekstrakStatus(st.data, gunung);
  if (!st || !ts) throw new GalatServer("TIDAK_ADA", "Belum ada data status resmi di cache");
  return ok({
    gunung: { kode: process.env.MAGMA_KODE_GUNUNG ?? "SMR", nama: gunung },
    status: { teksResmi: ts.teks, berlakuSejak: st.diambilPada.toISOString() },
    varTerakhir: { teksResmi: "", rekomendasiResmi: "", periode: "" }, // VAR kata per kata: belum dipetakan
    atribusi: bangunAtribusi({ waktuData: st.diambilPada, simulasi: false, segarSampai: st.segarSampai }),
  });
});
