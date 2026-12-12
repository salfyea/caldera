import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import { cekPeran } from "@/lib/auth/akses";
import { catatAudit } from "@/lib/audit";
import { api, bacaJson, GalatServer, ok } from "@/lib/http";
import { buatKejadian } from "@/lib/magma/kejadian";
import { bacaSnapshotVar } from "@/lib/magma/snapshot";
import { bacaHasilVar } from "@/lib/magma/var";

const Req = z.object({ skenarioId: z.string().regex(/^[a-z0-9-]{1,60}$/) });
const Skenario = z.object({ id: z.string(), tanggalAsliData: z.string(), teksResmi: z.string().min(1) });

/** SAAT-05: membentuk Kejadian SIMULASI dari berkas; TIDAK memanggil API MAGMA. */
export const POST = api(async (req) => {
  const s = await cekPeran(req, ["R1", "R2"]);
  const { skenarioId } = Req.parse(await bacaJson(req));
  const berkas = path.join(process.cwd(), "data", "simulasi", `${skenarioId}.json`);
  if (!fs.existsSync(berkas)) throw new GalatServer("TIDAK_ADA", "Skenario tidak ada");
  const sk = Skenario.parse(JSON.parse(fs.readFileSync(berkas, "utf-8")));
  const snapshot = await bacaSnapshotVar();
  const laporanArsip = snapshot
    ? bacaHasilVar(snapshot.data, process.env.MAGMA_KODE_GUNUNG || "SMR", { awal: sk.tanggalAsliData, akhir: sk.tanggalAsliData, arsip: true })
      .laporan.sort((a, b) => b.nomorLaporan.localeCompare(a.nomorLaporan))[0]
    : null;
  if (snapshot && !laporanArsip) throw new GalatServer("TIDAK_ADA", "Laporan resmi untuk tanggal simulasi tidak ada di arsip lokal");
  // idSumber unik per pemutaran supaya skenario yang sama bisa diputar ulang untuk demo
  const { kejadian } = await buatKejadian({ sumber: laporanArsip ? `simulasi:${sk.id}` : `simulasi-rilis:${sk.id}`, teksResmi: laporanArsip?.rekomendasiResmi ?? sk.teksResmi, idSumber: String(Date.now()), status: "SIMULASI", tanggalAsliData: sk.tanggalAsliData });
  await catatAudit({ siapa: s.id, tindakan: "SIMULASI_PUTAR", objek: kejadian.kode });
  return ok({ kejadianId: kejadian.id });
});
