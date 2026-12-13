// Hanya dipakai Vercel. Laptop tetap SQLite; di Vercel skema disalin menjadi Postgres.
import { execSync } from "node:child_process";
import fs from "node:fs";

const skema = "prisma/schema.vercel.prisma";
const asli = fs.readFileSync("prisma/schema.prisma", "utf-8");
const pg = asli.replace(/provider\s*=\s*"sqlite"/, 'provider = "postgresql"');
if (pg === asli) throw new Error('provider "sqlite" tidak ditemukan di prisma/schema.prisma');
fs.writeFileSync(skema, pg);

const jalankan = (perintah, env = {}) => execSync(perintah, { stdio: "inherit", env: { ...process.env, ...env } });

jalankan(`npx prisma generate --schema ${skema}`);
// Hanya deployment produksi yang mengubah basis data.
if (process.env.VERCEL_ENV === "production") {
  const langsung = { DATABASE_URL: process.env.NEON_DATABASE_URL_UNPOOLED || process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL };
  jalankan(`npx prisma db push --skip-generate --schema ${skema}`, langsung);
  jalankan("npx tsx --conditions react-server prisma/seed.ts", langsung);
  jalankan("npx tsx --conditions react-server scripts/isi-krb.ts", langsung);
}
jalankan("npx next build");
