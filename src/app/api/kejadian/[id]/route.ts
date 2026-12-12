import { cekPeran } from "@/lib/auth/akses";
import { bangunAtribusi } from "@/lib/atribusi";
import { db } from "@/lib/db";
import { api, GalatServer, ok } from "@/lib/http";

export const GET = api(async (req, ctx: { params: Promise<{ id: string }> }) => {
  await cekPeran(req, ["R1", "R2"]);
  const { id } = await ctx.params;
  const k = await db.kejadian.findUnique({ where: { id } });
  if (!k) throw new GalatServer("TIDAK_ADA", "Kejadian tidak ada");
  const lini = await db.lini.findMany({ where: { kejadianId: id }, orderBy: { waktu: "asc" }, take: 500 });
  return ok({
    id: k.id, kode: k.kode, status: k.status, sumber: k.sumber, teksResmi: k.teksResmi, sha256: k.sha256,
    dibuatPada: k.dibuatPada.toISOString(), ...(k.tanggalAsliData ? { tanggalAsliData: k.tanggalAsliData } : {}),
    lini: lini.map((l) => ({ waktu: l.waktu.toISOString(), jenis: l.jenis, ...(l.dusunKode ? { dusun: l.dusunKode } : {}), ...(l.keterangan ? { jalur: l.keterangan } : {}) })),
    atribusi: bangunAtribusi({ waktuData: k.dibuatPada, simulasi: k.status === "SIMULASI", tanggalAsliData: k.tanggalAsliData }),
  });
});
