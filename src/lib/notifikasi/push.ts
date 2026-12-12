import "server-only";
import { z } from "zod";
import { db } from "../db";
import { GalatServer } from "../http";

export const Sub = z.object({ endpoint: z.string().url().max(2048), keys: z.object({ p256dh: z.string().min(40).max(512), auth: z.string().min(10).max(256) }) });
export async function simpanPush(jenis: "AKUN" | "KONTAK" | "DUSUN", id: string, value: unknown) {
  const p = Sub.parse(value);
  const u = new URL(p.endpoint);
  const h = u.hostname;
  if (u.protocol !== "https:" || !(["fcm.googleapis.com", "updates.push.services.mozilla.com", "web.push.apple.com", "wns.windows.com"].includes(h) || h.endsWith(".push.apple.com") || h.endsWith(".notify.windows.com"))) throw new GalatServer("VALIDASI", "Endpoint push tidak dikenal");
  const ada = await db.langgananPush.findUnique({ where: { endpoint: p.endpoint } });
  if (ada && (ada.penerimaJenis !== jenis || ada.penerimaId !== id)) throw new GalatServer("DILARANG", "Endpoint sudah dipakai akun lain");
  await db.langgananPush.upsert({ where: { endpoint: p.endpoint }, create: { penerimaJenis: jenis, penerimaId: id, endpoint: p.endpoint, p256dh: p.keys.p256dh, auth: p.keys.auth }, update: { p256dh: p.keys.p256dh, auth: p.keys.auth, terakhirAktif: new Date() } });
}
