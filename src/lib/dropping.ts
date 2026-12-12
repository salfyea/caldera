import "server-only";
import { db } from "./db";
import { GalatServer } from "./http";
import { KonfirmasiReq } from "./schema";
import { teksKonfirmasi } from "./domain";

export async function konfirmasiDropping(id: string, body: unknown, base: string): Promise<string> {
  const { jadwalAmbil } = KonfirmasiReq.parse(body);
  const d = await db.dropping.findUnique({ where: { id } });
  if (!d) throw new GalatServer("TIDAK_ADA", "Bantuan tidak ada");
  await db.dropping.update({ where: { id }, data: { tiba: true, jadwalAmbil, dikonfirmasiPada: new Date() } });
  await db.lini.create({ data: { jenis: "BANTUAN_TIBA", dusunKode: d.dusunKode, keterangan: id } });
  return teksKonfirmasi(d.nama ?? `Titik bantuan ${id.slice(-4)}`, jadwalAmbil, `${base}/w/${d.dusunKode}`);
}
