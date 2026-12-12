import { db } from "@/lib/db";
import { api, GalatServer, ok } from "@/lib/http";
export const GET = api(async (_req, ctx: { params: Promise<{ kodeDusun: string }> }) => {
  const { kodeDusun } = await ctx.params;
  const d = await db.dusun.findUnique({ where: { kode: kodeDusun } });
  if (!d) throw new GalatServer("TIDAK_ADA", "Dusun tidak ada");
  return ok({ id: `/w/${encodeURIComponent(d.kode)}`, name: `CALDERA ${d.nama}`, short_name: "CALDERA", start_url: `/w/${encodeURIComponent(d.kode)}`, scope: "/", display: "standalone", background_color: "#f9fafb", theme_color: "#18242b", icons: [{ src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any maskable" }, { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any maskable" }] }, { headers: { "Cache-Control": "public, max-age=3600" } });
});
