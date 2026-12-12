const fmt = new Intl.DateTimeFormat("id-ID", {
  timeZone: "Asia/Jakarta",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

/** "10.01 WIB" */
export function jamWib(iso: string | Date): string {
  const d = typeof iso === "string" ? new Date(iso) : iso;
  if (Number.isNaN(d.getTime())) return "-";
  return fmt.format(d).replace(":", ".") + " WIB";
}

export function tanggalPendek(iso: string): string {
  const [y, m, d] = iso.split("-");
  return y && m && d ? `${d}-${m}-${y}` : iso;
}

const tgl = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

/** "19 Nov 2025" dari "2025-11-19". */
export function tanggalPanjang(iso: string): string {
  const d = new Date(`${iso.slice(0, 10)}T00:00:00Z`);
  return Number.isNaN(d.getTime()) ? iso : tgl.format(d);
}

/** "13 Des 2026 01.31 WIB" dari waktu ISO; tanggalnya ikut WIB, bukan UTC. */
export function tanggalJamWib(iso: string): string {
  const ms = Date.parse(iso);
  return Number.isNaN(ms) ? "-" : `${tanggalPanjang(new Date(ms + 7 * 3_600_000).toISOString())} ${jamWib(iso)}`;
}
