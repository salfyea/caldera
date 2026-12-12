import { api, ipDari, ok } from "@/lib/http";
import { rateLimit } from "@/lib/rateLimit";
import { db } from "@/lib/db";
import { atribusiKejadian, dasarUrl, droppingDusun, kejadianAktifDusun, kontakDariToken, tandaDusun, teksBagikan } from "@/lib/domain";
import { bangunAtribusi } from "@/lib/atribusi";

export const GET = api(async (req, ctx: { params: Promise<{ token: string }> }) => {
  rateLimit(`kades:${ipDari(req)}`, 60, 60);
  const { token } = await ctx.params;
  const t = await kontakDariToken(token);
  const dusun = await db.dusun.findUniqueOrThrow({ where: { kode: t.dusunKode } });
  const k = await kejadianAktifDusun(dusun.kode);
  const manual = k ? await db.isianManual.findFirst({ where: { kejadianId: k.id, dusunKode: dusun.kode }, orderBy: { waktu: "desc" } }) : null;
  const tautanWarga = k ? `${dasarUrl()}/w/${dusun.kode}?k=${k.id}` : "";
  return ok({
    dusun: { kode: dusun.kode, nama: dusun.nama, jumlahRumah: dusun.jumlahRumah },
    peran: t.peran === "R5" ? "R5" : "R4",
    kejadianAktif: k && {
      id: k.id, kode: k.kode, status: k.status, teksResmi: k.teksResmi, sha256: k.sha256,
      tandaSaya: await tandaDusun(k.id, dusun.kode),
      naskahToa: {
        pembuka: `Perhatian, warga ${dusun.nama}. Berikut kabar resmi dari PVMBG.`,
        penutup: "Sekali lagi, ini kabar resmi dari PVMBG. Ikuti arahan petugas BPBD dan perangkat desa.",
      },
      tautanWarga,
      teksBagikanWa: teksBagikan(k, tautanWarga),
    },
    isianManual: manual ? { jumlahRumah: manual.jumlahRumah, waktu: manual.waktu.toISOString() } : null,
    dropping: await droppingDusun(dusun.kode),
    atribusi: k ? atribusiKejadian(k) : bangunAtribusi({ waktuData: new Date(), simulasi: false }),
  });
});
