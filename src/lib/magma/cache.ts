import "server-only";
import { db } from "../db";

export async function simpanCache(endpoint: string, jawaban: unknown, intervalDetik: number) {
  const sekarang = new Date();
  const data = { jawaban: jawaban as object, diambilPada: sekarang, segarSampai: new Date(sekarang.getTime() + 2 * intervalDetik * 1000) };
  await db.cacheApi.upsert({ where: { endpoint }, create: { endpoint, ...data }, update: data });
}

export async function bacaCache(endpoint: string) {
  const c = await db.cacheApi.findUnique({ where: { endpoint } });
  if (!c) return null;
  return { data: c.jawaban as unknown, diambilPada: c.diambilPada, segar: c.segarSampai.getTime() > Date.now(), segarSampai: c.segarSampai };
}
