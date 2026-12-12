/** CSV sederhana (tanda kutip ganda didukung). Baris tak valid dilaporkan dengan nomor barisnya. */
export function parseCsv(teks: string): Record<string, string>[] {
  const baris = teks.replace(/^﻿/, "").split(/\r?\n/).filter((l) => l.trim() !== "");
  const pisah = (l: string) => {
    const out: string[] = [];
    let cur = "";
    let q = false;
    for (let i = 0; i < l.length; i++) {
      const c = l[i];
      if (c === '"') {
        if (q && l[i + 1] === '"') { cur += '"'; i++; } else q = !q;
      } else if (c === "," && !q) { out.push(cur); cur = ""; } else cur += c;
    }
    out.push(cur);
    return out.map((x) => x.trim());
  };
  const [kepala, ...isi] = baris;
  const kol = pisah(kepala);
  return isi.map((l, n) => {
    const v = pisah(l);
    if (v.length !== kol.length) throw new Error(`Baris ${n + 2}: jumlah kolom ${v.length}, seharusnya ${kol.length}`);
    return Object.fromEntries(kol.map((k, i) => [k, v[i]]));
  });
}
