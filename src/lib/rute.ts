// Rute jalan kaki terpendek (Dijkstra) pada graf jalan OSM. Murni hitungan jarak:
// tidak menilai apakah sebuah jalan aman. Ruas yang ditandai petugas TUTUP dilewati.

export type Titik = [lng: number, lat: number];
export type Graf = { n: Titik[]; e: [a: number, b: number, panjang: number, tengah: number[]][] };
export type Rute = { garis: Titik[]; meter: number; keJalan: number };

const R = 111_320;
export function jarakM(a: Titik, b: Titik): number {
  const k = Math.cos(((a[1] + b[1]) / 2) * (Math.PI / 180));
  return Math.hypot((b[0] - a[0]) * R * k, (b[1] - a[1]) * R);
}

export function garisRuas(g: Graf, i: number): Titik[] {
  const [a, b, , t] = g.e[i];
  const isi: Titik[] = [];
  for (let j = 0; j < t.length; j += 2) isi.push([t[j], t[j + 1]]);
  return [g.n[a], ...isi, g.n[b]];
}

/** Titik terdekat pada sebuah garis, beserta jaraknya dari awal garis. */
function proyeksi(p: Titik, garis: Titik[]) {
  const k = Math.cos(p[1] * (Math.PI / 180));
  let terbaik = { jauh: Infinity, titik: garis[0], sepanjang: 0, seg: 0 };
  let lalu = 0;
  for (let s = 0; s < garis.length - 1; s++) {
    const a = garis[s], b = garis[s + 1];
    const dx = (b[0] - a[0]) * k, dy = b[1] - a[1];
    const u = dx || dy ? Math.max(0, Math.min(1, ((p[0] - a[0]) * k * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy))) : 0;
    const q: Titik = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
    const jauh = jarakM(p, q);
    if (jauh < terbaik.jauh) terbaik = { jauh, titik: q, sepanjang: lalu + jarakM(a, q), seg: s };
    lalu += jarakM(a, b);
  }
  return { ...terbaik, total: lalu };
}

const tengahGaris = (garis: Titik[]): Titik => {
  if (garis.length === 2) return [(garis[0][0] + garis[1][0]) / 2, (garis[0][1] + garis[1][1]) / 2];
  return garis[Math.floor(garis.length / 2)];
};

/** Ruas yang terkena penutupan: berimpit dengan garis ruas yang ditandai TUTUP. */
export function ruasTertutup(g: Graf, tutup: Titik[][], batas = 20): Set<number> {
  const hasil = new Set<number>();
  if (!tutup.length) return hasil;
  for (let i = 0; i < g.e.length; i++) {
    const garis = garisRuas(g, i);
    const m = tengahGaris(garis);
    if (tutup.some((t) => proyeksi(m, t).jauh <= batas || proyeksi(tengahGaris(t), garis).jauh <= batas)) hasil.add(i);
  }
  return hasil;
}

function tempel(g: Graf, p: Titik, tertutup: Set<number>) {
  let terbaik: (ReturnType<typeof proyeksi> & { ruas: number }) | null = null;
  for (let i = 0; i < g.e.length; i++) {
    if (tertutup.has(i)) continue;
    const q = proyeksi(p, garisRuas(g, i));
    if (!terbaik || q.jauh < terbaik.jauh) terbaik = { ...q, ruas: i };
  }
  return terbaik;
}

class Tumpukan {
  private a: [number, number][] = [];
  get isi() { return this.a.length; }
  taruh(d: number, v: number) {
    const a = this.a;
    let i = a.push([d, v]) - 1;
    while (i > 0) {
      const induk = (i - 1) >> 1;
      if (a[induk][0] <= a[i][0]) break;
      [a[induk], a[i]] = [a[i], a[induk]];
      i = induk;
    }
  }
  ambil(): [number, number] {
    const a = this.a, atas = a[0], akhir = a.pop()!;
    if (a.length) {
      a[0] = akhir;
      for (let i = 0; ; ) {
        let k = 2 * i + 1;
        if (k >= a.length) break;
        if (k + 1 < a.length && a[k + 1][0] < a[k][0]) k++;
        if (a[i][0] <= a[k][0]) break;
        [a[i], a[k]] = [a[k], a[i]];
        i = k;
      }
    }
    return atas;
  }
}

export function cariRute(g: Graf, dari: Titik, ke: Titik, tertutup: Set<number> = new Set()): Rute | null {
  const s = tempel(g, dari, tertutup);
  const t = tempel(g, ke, tertutup);
  if (!s || !t) return null;

  // Potongan ruas dari titik tempel ke salah satu ujungnya.
  const potong = (x: NonNullable<typeof s>, ujung: "a" | "b"): Titik[] => {
    const garis = garisRuas(g, x.ruas);
    return ujung === "a" ? [x.titik, ...garis.slice(0, x.seg + 1).reverse()] : [x.titik, ...garis.slice(x.seg + 1)];
  };

  if (s.ruas === t.ruas) {
    const garis = garisRuas(g, s.ruas);
    const [p, q] = s.sepanjang <= t.sepanjang ? [s, t] : [t, s];
    const isi = [p.titik, ...garis.slice(p.seg + 1, q.seg + 1), q.titik];
    return { garis: p === s ? isi : isi.reverse(), meter: q.sepanjang - p.sepanjang, keJalan: s.jauh };
  }

  const tetangga: [number, number][][] = g.n.map(() => []);
  g.e.forEach(([a, b], i) => {
    if (tertutup.has(i)) return;
    tetangga[a].push([b, i]);
    tetangga[b].push([a, i]);
  });

  const jarak = new Array<number>(g.n.length).fill(Infinity);
  const asal = new Array<[number, number] | null>(g.n.length).fill(null);
  const antre = new Tumpukan();
  const [sa, sb] = g.e[s.ruas];
  for (const [v, d] of [[sa, s.sepanjang], [sb, s.total - s.sepanjang]] as const) {
    if (d < jarak[v]) { jarak[v] = d; antre.taruh(d, v); }
  }
  while (antre.isi) {
    const [d, v] = antre.ambil();
    if (d > jarak[v]) continue;
    for (const [w, i] of tetangga[v]) {
      const baru = d + g.e[i][2];
      if (baru < jarak[w]) { jarak[w] = baru; asal[w] = [v, i]; antre.taruh(baru, w); }
    }
  }

  const [ta, tb] = g.e[t.ruas];
  const lewatA = jarak[ta] + t.sepanjang, lewatB = jarak[tb] + (t.total - t.sepanjang);
  const meter = Math.min(lewatA, lewatB);
  if (!Number.isFinite(meter)) return null;

  let v = lewatA <= lewatB ? ta : tb;
  const akhir = potong(t, lewatA <= lewatB ? "a" : "b").reverse();
  const tengah: Titik[] = [];
  while (asal[v]) {
    const [dari_, i] = asal[v]!;
    const garis = garisRuas(g, i);
    if (g.e[i][0] !== dari_) garis.reverse();
    tengah.unshift(...garis.slice(1));
    v = dari_;
  }
  return { garis: [...potong(s, v === sa ? "a" : "b"), ...tengah, ...akhir], meter, keJalan: s.jauh };
}

const ARAH = ["utara", "timur laut", "timur", "tenggara", "selatan", "barat daya", "barat", "barat laut"];
/** Arah mata angin dari titik pertama rute ke titik sekitar 40 m di depan. */
export function arahAwal(garis: Titik[]): string {
  const a = garis[0];
  const b = garis.find((p) => jarakM(a, p) >= 40) ?? garis[garis.length - 1];
  const sudut = (Math.atan2((b[0] - a[0]) * Math.cos(a[1] * (Math.PI / 180)), b[1] - a[1]) * 180) / Math.PI;
  return ARAH[Math.round(((sudut + 360) % 360) / 45) % 8];
}

export const teksJarak = (m: number) => (m < 950 ? `${Math.max(10, Math.round(m / 10) * 10)} m` : `${(m / 1000).toFixed(1).replace(".", ",")} km`);
/** Jalan kaki 4 km/jam. */
export const menitJalan = (m: number) => Math.max(1, Math.round(m / 67));
