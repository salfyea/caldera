import { z } from "zod";
import { cekPeran } from "@/lib/auth/akses";
import { catatAudit } from "@/lib/audit";
import { db } from "@/lib/db";
import { api, bacaJson, GalatServer, ok } from "@/lib/http";
import { periksaCsv, type Ditolak } from "@/lib/impor";

const Req = z.object({ csv: z.string().min(1, "Berkas kosong").max(100_000, "Berkas maksimal 100 KB") });

/** PRA-01. Admin sistem atau perangkat desa mengunggah dusun atau kontak. Nomor HP tidak masuk log. */
export const POST = api(async (req) => {
  const s = await cekPeran(req, ["R1", "R3"]);
  const { csv } = Req.parse(await bacaJson(req));
  let h: ReturnType<typeof periksaCsv>;
  try {
    h = periksaCsv(csv);
  } catch (e) {
    throw new GalatServer("VALIDASI", e instanceof Error ? e.message : "CSV tidak terbaca", "csv");
  }
  const ditolak: Ditolak[] = [...h.ditolak];
  const akun = s.peran === "R3" ? await db.akun.findUnique({ where: { id: s.id } }) : null;
  const desaId = akun?.desaId ?? "SUMBERWULUH";
  let masuk = 0;
  if (h.jenis === "dusun") {
    for (const d of h.sah) {
      const lama = await db.dusun.findUnique({ where: { kode: d.kode } });
      const data = { nama: d.nama, lat: d.lat, lng: d.lng, jumlahRumah: d.jumlah_rumah, urutanKirim: d.urutan_kirim };
      // Label KRB melekat pada titik: bila titik pindah, label lama tidak berlaku lagi.
      const pindah = lama && (lama.lat !== d.lat || lama.lng !== d.lng);
      await db.dusun.upsert({ where: { kode: d.kode }, create: { kode: d.kode, desaId, ...data }, update: { ...data, ...(pindah ? { labelKrb: null } : {}) } });
      masuk++;
    }
  } else {
    const ada = new Set((await db.dusun.findMany({ select: { kode: true } })).map((d) => d.kode));
    for (const k of h.sah) {
      if (!ada.has(k.dusun_kode)) {
        ditolak.push({ baris: k.baris, alasan: `dusun ${k.dusun_kode} belum ada` });
        continue;
      }
      const kunci = { dusunKode: k.dusun_kode, peran: k.peran, urutan: k.urutan };
      const lama = await db.kontak.findFirst({ where: kunci });
      // Nomor baru belum pernah diuji, jadi tanda lulus uji dicabut.
      if (lama) await db.kontak.update({ where: { id: lama.id }, data: { nama: k.nama, nomor: k.nomor, ...(lama.nomor !== k.nomor ? { lulusUji: false } : {}) } });
      else await db.kontak.create({ data: { ...kunci, nama: k.nama, nomor: k.nomor } });
      masuk++;
    }
  }
  await catatAudit({ siapa: s.id, tindakan: `IMPOR_${h.jenis.toUpperCase()}`, objek: `${masuk} masuk, ${ditolak.length} ditolak` });
  return ok({ jenis: h.jenis, masuk, ditolak: ditolak.sort((a, b) => a.baris - b.baris) });
});
