import { execSync } from "node:child_process";
import fs from "node:fs";

// Basis data uji terpisah (SQLite), dibuat ulang tiap menjalankan tes.
export default function setup() {
  for (const f of ["prisma/test.db", "prisma/test.db-journal"]) if (fs.existsSync(f)) fs.rmSync(f);
  execSync("npx prisma db push --skip-generate --accept-data-loss", { stdio: "ignore", env: { ...process.env, DATABASE_URL: "file:./test.db" } });
}
