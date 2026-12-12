import { execSync } from "node:child_process";
import fs from "node:fs";

// Basis data uji terpisah (SQLite), dibuat ulang tiap menjalankan tes.
export default function setup() {
  for (const f of ["prisma/test.db", "prisma/test.db-journal"]) if (fs.existsSync(f)) fs.rmSync(f);
  // Pada mesin macOS ini schema engine kadang gagal tanpa RUST_LOG saat DB baru dibuat.
  execSync("npx prisma db push --skip-generate --accept-data-loss", { stdio: "pipe", env: { ...process.env, DATABASE_URL: "file:./test.db", RUST_LOG: "debug" } });
}
