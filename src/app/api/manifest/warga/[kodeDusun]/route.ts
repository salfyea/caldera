import { db } from "@/lib/db";
import { api, GalatServer, ok } from "@/lib/http";
export const GET = api(async (_req, ctx: { params: Promise<{ kodeDusun: string }> }) => {
  const { kodeDusun } = await ctx.params;
  const d = await db.dusun.findUnique({ where: { kode: kodeDusun } });
  if (!d) throw new GalatServer("TIDAK_ADA", "Dusun tidak ada");
  return ok({
    id: `/w/${encodeURIComponent(d.kode)}`,
    name: `CALDERA ${d.nama}`,
    short_name: "CALDERA",
    start_url: `/w/${encodeURIComponent(d.kode)}`,
    scope: "/",
    display: "standalone",
    background_color: "#f5ede0",
    theme_color: "#3d2b1f",
    icons: [
      { src: "/icon-192.png?v=kenti", sizes: "192x192", type: "image/png", purpose: "any maskable" },
      { src: "/icon-512.png?v=kenti", sizes: "512x512", type: "image/png", purpose: "any maskable" },
    ],
  }, { headers: { "Cache-Control": "public, max-age=3600" } });
});
