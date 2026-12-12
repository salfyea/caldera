import "server-only";
import { z } from "zod";

const Res = z.object({
  success: z.literal(true),
  data: z.object({ volcano: z.object({ namobj: z.string(), remark: z.string() }).nullish() }),
});

/** Teks zona gunung api untuk satu titik, apa adanya dari MAGMA. null = tidak ada data (bukan berarti aman). */
export function bacaLabelKrb(json: unknown): string | null {
  const v = Res.parse(json).data.volcano;
  return v ? `${v.namobj}: ${v.remark}` : null;
}

/** Endpoint publik Geohazard Location Awareness (`my-location`), tanpa token. */
export async function ambilLabelKrb(lat: number, lng: number): Promise<string | null> {
  const dasar = (process.env.MAGMA_BASE_URL || "https://vsi.esdm.go.id/data").replace(/\/$/, "");
  const res = await fetch(`${dasar}/api/public/geohazard/my-location?lat=${lat}&lng=${lng}`, { signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`MAGMA ${res.status}`);
  return bacaLabelKrb(await res.json());
}
