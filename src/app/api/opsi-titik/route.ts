import fs from "node:fs";
import path from "node:path";
import { cekPeran } from "@/lib/auth/akses";
import { kandidatFasilitas } from "@/lib/fasilitas";
import { db } from "@/lib/db";
import { api, GalatServer, ok } from "@/lib/http";
import { teksKrbTitik } from "@/lib/krb";
import { namaTitik } from "@/lib/namaTitik";
import { ambilKrbTitik } from "@/lib/krbTitik";
import { OpsiTitikRes } from "@/lib/schema";

/** PASCA-03. Membaca keluaran Colab (data/gis/opsi_titik_<S>.json). Berlabel SIMULASI. */
export const GET = api(async (req) => {
  await cekPeran(req, ["R2"]);
  const sk = req.nextUrl.searchParams.get("skenario") ?? "S1";
  if (!/^S[0-9]{1,2}$/.test(sk)) throw new GalatServer("VALIDASI", "skenario tidak valid", "skenario");
  const berkas = path.join(process.cwd(), "data/gis", `opsi_titik_${sk}.json`);
  if (!fs.existsSync(berkas)) throw new GalatServer("TIDAK_ADA", "Skenario tidak ada");
  const hasil = OpsiTitikRes.parse(JSON.parse(fs.readFileSync(berkas, "utf-8")));
  const nama = new Map(kandidatFasilitas().map((f) => [f.id, f.nama]));
  const dusun = await db.dusun.findMany({ select: { nama: true, lat: true, lng: true } });
  const krb = await ambilKrbTitik();
  for (const o of hasil.opsi) o.titik = o.titik.map((t) => ({ ...t, nama: namaTitik(nama.get(t.id), t.lat, t.lng, dusun), krb: teksKrbTitik(krb.get(t.id)) }));
  return ok(hasil);
});
