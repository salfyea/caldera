import { db } from "@/lib/db";
import { atribusiKejadian, kejadianAktifDusun } from "@/lib/domain";
import { bangunAtribusi } from "@/lib/atribusi";
import { api, GalatServer, ipDari, ok } from "@/lib/http";
import { rateLimit } from "@/lib/rateLimit";

const NAMA_TITIK = "Titik ambil yang dikonfirmasi petugas desa";

/** SAAT-09 + PASCA-06. Publik. Titik ambil HANYA yang sudah dikonfirmasi (tiba=true). */
export const GET = api(async (req, ctx: { params: Promise<{ kodeDusun: string }> }) => {
  rateLimit(`warga:${ipDari(req)}`, 60, 60);
  const { kodeDusun } = await ctx.params;
  const d = await db.dusun.findUnique({ where: { kode: kodeDusun.slice(0, 10) } });
  if (!d) throw new GalatServer("TIDAK_ADA", "Dusun tidak ada");
  const k = await kejadianAktifDusun(d.kode);
  const drop = await db.dropping.findMany({ where: { dusunKode: d.kode, tiba: true }, orderBy: { dikonfirmasiPada: "desc" }, take: 10 });
  const titikAmbil = [];
  for (const x of drop) {
    const isi = await db.isiDropping.findMany({ where: { droppingId: x.id } });
    titikAmbil.push({
      id: x.id, nama: `${NAMA_TITIK}: ${x.nama ?? `Titik bantuan ${x.id.slice(-4)}`}`, lat: x.lat, lng: x.lng,
      jadwal: x.jadwalAmbil ?? "", jenisBantuan: isi.map((i) => i.kategori), statusDistribusi: x.statusDistribusi,
      dikonfirmasiPada: (x.dikonfirmasiPada ?? x.waktu).toISOString(),
    });
  }
  const semuaDusun = await db.dusun.findMany({ orderBy: { kode: "asc" } });
  const tutup = await db.ruasJalan.findMany({ where: { status: "TUTUP" } });
  return ok({
    // Titik kumpul dusun lain dan ruas yang ditutup petugas, untuk hitung rute di HP.
    titikLain: semuaDusun.filter((x) => x.kode !== d.kode).map((x) => ({ nama: `Balai ${x.nama}`, lat: x.lat, lng: x.lng })),
    ruasTutup: tutup.map((r) => (r.geom as { coordinates: [number, number][] }).coordinates),
    dusun: { kode: d.kode, nama: d.nama },
    kabar: k && { kejadianId: k.id, status: k.status, teksResmi: k.teksResmi, sha256: k.sha256 },
    // Titik kumpul sintetis: koordinat dusun. Ganti dengan data resmi BPBD.
    titikKumpul: [{ nama: `Titik kumpul yang ditetapkan BPBD: Balai ${d.nama}`, lat: d.lat, lng: d.lng }],
    titikAmbil,
    atribusi: k ? atribusiKejadian(k) : bangunAtribusi({ waktuData: new Date(), simulasi: false }),
  });
});
