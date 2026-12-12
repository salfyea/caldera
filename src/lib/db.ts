import { PrismaClient } from "@prisma/client";

const g = globalThis as unknown as { prisma?: PrismaClient };
// Di Vercel (Postgres) pakai koneksi pooled supaya fungsi serverless tidak menghabiskan sambungan.
const pooled = process.env.DATABASE_URL_POOLED;
export const db = g.prisma ?? new PrismaClient(pooled ? { datasourceUrl: pooled } : undefined);
if (process.env.NODE_ENV !== "production") g.prisma = db;
