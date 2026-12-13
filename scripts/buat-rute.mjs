// Meringkas jaringan jalan OSM (data/gis/05d) menjadi graf kecil yang dihitung di HP warga.
// Jalankan ulang bila datanya berubah: node scripts/buat-rute.mjs
import fs from "node:fs";

const asal = JSON.parse(fs.readFileSync("data/gis/05d/jaringan_jalan.geojson", "utf-8"));
const bulat = (x) => Math.round(x * 1e5) / 1e5;
const simpul = [];
const nomor = new Map();
const ambil = (id, titik) => {
  if (!nomor.has(id)) { nomor.set(id, simpul.length); simpul.push([bulat(titik[0]), bulat(titik[1])]); }
  return nomor.get(id);
};
const ruas = [];
const ada = new Set();
for (const f of asal.features) {
  const g = f.geometry.coordinates;
  const a = ambil(f.properties.u, g[0]);
  const b = ambil(f.properties.v, g[g.length - 1]);
  const panjang = Math.round(f.properties.length * 10) / 10;
  const kunci = `${Math.min(a, b)}-${Math.max(a, b)}-${Math.round(panjang)}`;
  if (ada.has(kunci)) continue; // arah sebaliknya: pejalan kaki boleh dua arah
  ada.add(kunci);
  ruas.push([a, b, panjang, g.slice(1, -1).flatMap(([x, y]) => [bulat(x), bulat(y)])]);
}
fs.mkdirSync("public/rute", { recursive: true });
fs.writeFileSync("public/rute/jalan.json", JSON.stringify({ sumber: "OpenStreetMap contributors (ODbL)", n: simpul, e: ruas }));
console.log(`${simpul.length} simpul, ${ruas.length} ruas`);
