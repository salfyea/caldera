import { z } from "zod";
import { db } from "@/lib/db";
import { kontakDariToken, tandaDusun } from "@/lib/domain";
import { api, bacaJson, GalatServer, ipDari, ok } from "@/lib/http";
import { latihanAktif } from "@/lib/latihan";
import { rateLimit } from "@/lib/rateLimit";
import { catatTanda } from "@/lib/sms/proses";

const Req = z.object({ jenis: z.enum(["DITERIMA", "DIUMUMKAN"]) });
type Konteks = { params: Promise<{ token: string }> };

/** Latihan yang sedang berjalan untuk dusun pemilik tautan, bila dusunnya memang dikirimi. */
async function cari(token: string) {
  const t = await kontakDariToken(token);
  if (t.peran !== "R4" && t.peran !== "R5") throw new GalatServer("DILARANG", "Peran tidak boleh memberi tanda");
  const k = await latihanAktif();
  const dikirim = k && (await db.lini.findFirst({ where: { kejadianId: k.id, dusunKode: t.dusunKode, jenis: "SMS_TERKIRIM" } }));
  return { t, k: dikirim ? k : null };
}

export const GET = api(async (req, ctx: Konteks) => {
  rateLimit(`latihan:${ipDari(req)}`, 120, 60);
  const { t, k } = await cari((await ctx.params).token);
  return ok({ latihan: k ? { kode: k.kode, tanda: await tandaDusun(k.id, t.dusunKode) } : null });
});

export const POST = api(async (req, ctx: Konteks) => {
  rateLimit(`latihan:${ipDari(req)}`, 120, 60);
  const { t, k } = await cari((await ctx.params).token);
  const { jenis } = Req.parse(await bacaJson(req));
  if (!k) throw new GalatServer("TIDAK_ADA", "Latihan sudah selesai");
  await catatTanda(k.id, t.dusunKode, t.kontakId, jenis, "WEB");
  return ok({ latihan: { kode: k.kode, tanda: await tandaDusun(k.id, t.dusunKode) } });
});
