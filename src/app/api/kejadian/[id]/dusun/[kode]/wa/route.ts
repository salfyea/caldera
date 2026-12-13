import { cekPeran } from "@/lib/auth/akses";
import { loginDemoAktif } from "@/lib/auth/demo";
import { buatUndangan } from "@/lib/auth/undangan";
import { db } from "@/lib/db";
import { dasarUrl, teksBagikan } from "@/lib/domain";
import { api, GalatServer, ok } from "@/lib/http";

export const dynamic = "force-dynamic";

/**
 * Pesan WhatsApp (wa.me) untuk kepala dusun; petugas sendiri yang menekan Kirim.
 * Selama masuk demo aktif siapa pun bisa menjadi BPBD, jadi nomor dan tautan konfirmasi kepala dusun tidak diberikan.
 */
export const GET = api(async (req, ctx: { params: Promise<{ id: string; kode: string }> }) => {
  await cekPeran(req, ["R1", "R2"]);
  const { id, kode } = await ctx.params;
  const k = await db.kejadian.findUnique({ where: { id } });
  const d = await db.dusun.findUnique({ where: { kode } });
  if (!k || !d) throw new GalatServer("TIDAK_ADA", "Kejadian atau dusun tidak ada");
  const demo = loginDemoAktif();
  const kades = await db.kontak.findFirst({ where: { dusunKode: kode, peran: "R4" }, orderBy: { urutan: "asc" } });
  if (!demo && !kades) throw new GalatServer("TIDAK_ADA", "Kepala dusun belum terdaftar");
  const tautan = !demo && kades ? `${dasarUrl()}/k/${await buatUndangan(kades.id)}` : `${dasarUrl()}/w/${kode}`;
  return ok({
    demo,
    nomor: !demo && kades ? kades.nomor.replace(/\D/g, "") : "",
    teks: `Kepala ${d.nama}, mohon konfirmasi sudah menerima kabar ini.\n\n${teksBagikan(k, tautan)}`,
  });
});
