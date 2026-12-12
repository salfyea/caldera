import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
      "server-only": path.resolve(__dirname, "src/lib/server-only-stub.ts"),
    },
  },
  test: {
    include: ["src/**/*.test.ts", "worker/**/*.test.ts"],
    globalSetup: ["./src/test/setup.ts"],
    fileParallelism: false,
    env: {
      DATABASE_URL: "file:./test.db",
      SESSION_SECRET: "x".repeat(40),
      TOKEN_ENC_KEY: Buffer.alloc(32, 7).toString("base64"),
      SMS_WEBHOOK_SECRET: "rahasia-uji",
      SMS_MODE: "simulasi",
      PUBLIC_BASE_URL: "http://uji.local",
      ESKALASI_MENIT_CADANGAN: "3",
      ESKALASI_MENIT_BPBD: "6",
    },
  },
});
