import { PrismaClient } from "@prisma/client";

const g = globalThis as unknown as { prisma?: PrismaClient };
// Di Vercel (Postgres) pakai koneksi pooled supaya fungsi serverless tidak menghabiskan sambungan.
const pooled = process.env.NEON_DATABASE_URL || process.env.DATABASE_URL_POOLED;
// Batas sambung 20 detik: basis data yang baru "bangun" bisa lewat dari bawaan 5 detik.
const url = pooled && `${pooled}${pooled.includes("?") ? "&" : "?"}connect_timeout=20`;
export const db = g.prisma ?? new PrismaClient(url ? { datasourceUrl: url } : undefined);
if (process.env.NODE_ENV !== "production") g.prisma = db;
