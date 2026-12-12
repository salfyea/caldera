import { cekPeran } from "@/lib/auth/akses";
import { bangunAtribusi } from "@/lib/atribusi";
import { api, GalatServer, ok } from "@/lib/http";
import { bacaCache } from "@/lib/magma/cache";
import { ekstrakTeks } from "@/lib/magma/ekstrak";

/** SAAT-13: status resmi + VAR terakhir dari cache, apa adanya. */
export const GET = api(async (req) => {
  await cekPeran(req, ["R1", "R2", "R3", "R6"]);
  const st = await bacaCache("statusDate");
  const v = await bacaCache("var");
  const ts = st && ekstrakTeks(st.data);
  if (!st || !ts) throw new GalatServer("TIDAK_ADA", "Belum ada data status resmi di cache");
  const tv = v && ekstrakTeks(v.data);
  return ok({
    gunung: { kode: process.env.MAGMA_GUNUNG_DEMO ?? "", nama: process.env.MAGMA_GUNUNG_DEMO ?? "" },
    status: { teksResmi: ts.teks, berlakuSejak: st.diambilPada.toISOString() },
    varTerakhir: { teksResmi: tv?.teks ?? "", rekomendasiResmi: "", periode: "" },
    atribusi: bangunAtribusi({ waktuData: st.diambilPada, simulasi: false, segarSampai: st.segarSampai }),
  });
});
