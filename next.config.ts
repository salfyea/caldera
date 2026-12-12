import type { NextConfig } from "next";

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Dibaca lewat fs saat berjalan; harus ikut terbawa ke fungsi serverless.
  outputFileTracingIncludes: { "/api/**/*": ["./data/gis/**/*", "./data/simulasi/**/*"] },
};

export default config;
