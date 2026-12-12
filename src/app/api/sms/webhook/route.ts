import { timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { db } from "@/lib/db";
import { api, ipDari, ok } from "@/lib/http";
import { rateLimit } from "@/lib/rateLimit";
import { prosesBalasan } from "@/lib/sms/proses";

const Payload = z.object({
  event: z.string(),
  payload: z.object({ sender: z.string().max(30), message: z.string().max(500), receivedAt: z.string().optional() }),
});

function rahasiaCocok(k: string | null): boolean {
  const benar = process.env.SMS_WEBHOOK_SECRET ?? "";
  if (!k || !benar) return false;
  const a = Buffer.from(k);
  const b = Buffer.from(benar);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Selalu 200 {ok:true}: jangan bocorkan apakah nomor terdaftar atau rahasia benar. */
export const POST = api(async (req) => {
  rateLimit(`webhook:${ipDari(req)}`, 120, 60);
  if (!rahasiaCocok(req.nextUrl.searchParams.get("k"))) {
    await db.lini.create({ data: { jenis: "WEBHOOK_DITOLAK", keterangan: "rahasia salah" } });
    return ok({ ok: true });
  }
  const p = Payload.safeParse(await req.json().catch(() => null));
  if (p.success && p.data.event === "sms:received") await prosesBalasan(p.data.payload);
  return ok({ ok: true });
});
