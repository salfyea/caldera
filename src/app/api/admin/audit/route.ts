import { z } from "zod";
import { cekPeran } from "@/lib/auth/akses";
import { db } from "@/lib/db";
import { api, ok } from "@/lib/http";

const Query = z.object({
  ambil: z.coerce.number().int().min(1).max(100).default(50),
  cursor: z.string().max(50).optional(),
});

/** Riwayat perubahan untuk admin; hanya metadata tanpa token dan nomor HP. */
export const GET = api(async (req) => {
  await cekPeran(req, ["R1"]);
  const q = Query.parse(Object.fromEntries(req.nextUrl.searchParams));
  const daftar = await db.logAudit.findMany({
    ...(q.cursor ? { cursor: { id: q.cursor }, skip: 1 } : {}),
    orderBy: [{ waktu: "desc" }, { id: "desc" }],
    take: q.ambil,
  });
  return ok({
    log: daftar.map((x) => ({ id: x.id, siapa: x.siapa, tindakan: x.tindakan, objek: x.objek, waktu: x.waktu.toISOString() })),
    cursorBerikutnya: daftar.length === q.ambil ? daftar.at(-1)?.id ?? null : null,
  });
});
