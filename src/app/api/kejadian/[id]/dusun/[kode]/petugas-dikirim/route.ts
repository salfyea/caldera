import { cekPeran } from "@/lib/auth/akses";
import { catatAudit } from "@/lib/audit";
import { db } from "@/lib/db";
import { api, GalatServer, ok } from "@/lib/http";

export const POST = api(async (req, ctx: { params: Promise<{ id: string; kode: string }> }) => {
  const s = await cekPeran(req, ["R2"]);
  const { id, kode } = await ctx.params;
  const e = await db.eskalasi.findFirst({ where: { kejadianId: id, dusunKode: kode, tahap: 3 } });
  if (!e) throw new GalatServer("TIDAK_ADA", "Dusun ini belum masuk daftar perlu didatangi");
  await db.eskalasi.update({ where: { id: e.id }, data: { petugasDikirim: true } });
  await db.lini.create({ data: { kejadianId: id, jenis: "PETUGAS_DIKIRIM", dusunKode: kode } });
  await catatAudit({ siapa: s.id, tindakan: "PETUGAS_DIKIRIM", objek: `${id}/${kode}` });
  return ok({ ok: true });
});
