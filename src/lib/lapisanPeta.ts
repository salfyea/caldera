import type { ZonaKrb } from "@/lib/krbPeta";
import type { DataCap } from "@/lib/magma/area";
import { GOOGLE, PETA_GOOGLE, sesiGoogle } from "@/lib/petaGoogle";
import { tanggalJamWib } from "@/lib/waktu";

const PETA_KRB = "https://magma.esdm.go.id/v1/gunung-api/peta-kawasan-rawan-bencana";
const ROMAWI = { 1: "I", 2: "II", 3: "III" } as const;
// Coklat bertingkat, supaya tidak tertukar dengan warna status tanda terima.
const ISI = { 1: { fillColor: "#e3b887", fillOpacity: 0.34 }, 2: { fillColor: "#b0713f", fillOpacity: 0.42 }, 3: { fillColor: "#6e3517", fillOpacity: 0.55 } } as const;

const ESRI = "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";
const PETA_DASAR = [
  { nama: "Jalan (OpenStreetMap)", url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png", asli: 19, atribusi: "© OpenStreetMap contributors" },
  { nama: "Rupabumi Indonesia (BIG)", url: "https://geoservices.big.go.id/rbi/rest/services/BASEMAP/Rupabumi_Indonesia/MapServer/tile/{z}/{y}/{x}", asli: 16, atribusi: "© Badan Informasi Geospasial" },
  { nama: "Topografi (OpenTopoMap)", url: "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png", asli: 17, atribusi: "© OpenStreetMap contributors, SRTM · © OpenTopoMap (CC-BY-SA)" },
  { nama: "Citra satelit (Esri)", url: ESRI, asli: 17, atribusi: "Citra © Esri, Maxar, Earthstar Geographics" },
];
const KUNCI_DASAR = "caldera-peta-dasar";

/** Peta dasar pilihan terakhir diingat di peramban ini. */
function pasangDasar(L: typeof import("leaflet"), peta: import("leaflet").Map) {
  let pilihan: string | null = null;
  try { pilihan = localStorage.getItem(KUNCI_DASAR); } catch { /* mode privat */ }
  const daftar: Record<string, import("leaflet").TileLayer> = {};
  for (const d of PETA_DASAR) daftar[d.nama] = L.tileLayer(d.url, { maxZoom: 19, maxNativeZoom: d.asli, attribution: d.atribusi });
  const awal = daftar[pilihan ?? ""] ? pilihan! : PETA_DASAR[0].nama;
  daftar[awal].addTo(peta);
  // Saringan warna peta CALDERA tidak dipakai di citra satelit dan peta Google supaya warnanya asli.
  const tandai = (nama: string) => peta.getContainer().classList.toggle("warna-asli", nama.startsWith("Citra") || nama.includes("Google"));
  tandai(awal);
  peta.on("baselayerchange", (e) => {
    tandai(e.name);
    try { localStorage.setItem(KUNCI_DASAR, e.name); } catch { /* mode privat */ }
  });
  return daftar;
}

/** Tambah pilihan Google bila kuncinya ada dan diterima. */
async function pasangGoogle(L: typeof import("leaflet"), peta: import("leaflet").Map, kontrol: import("leaflet").Control.Layers, dasar: Record<string, import("leaflet").TileLayer>, hilang: () => boolean) {
  const kunci = process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY;
  if (!kunci) return;
  for (const g of PETA_GOOGLE) {
    const sesi = await sesiGoogle(kunci, g.jenis);
    if (!sesi || hilang()) return;
    const isian = `session=${encodeURIComponent(sesi)}&key=${encodeURIComponent(kunci)}`;
    const lapis = L.tileLayer(`${GOOGLE}/v1/2dtiles/{z}/{x}/{y}?${isian}`, { maxZoom: 19, attribution: "Google Maps" });
    // Hak cipta data berubah menurut wilayah yang dilihat; Google mewajibkan ditampilkan.
    let hak = "";
    const perbarui = async () => {
      const b = peta.getBounds();
      const r = await ambil<{ copyright?: string }>(`${GOOGLE}/tile/v1/viewport?${isian}&zoom=${peta.getZoom()}&north=${b.getNorth()}&south=${b.getSouth()}&east=${b.getEast()}&west=${b.getWest()}`);
      if (hilang() || !peta.hasLayer(lapis)) return;
      if (hak) peta.attributionControl.removeAttribution(hak);
      hak = r?.copyright ?? "";
      if (hak) peta.attributionControl.addAttribution(hak);
    };
    lapis.on("add", () => { peta.on("moveend", perbarui); void perbarui(); });
    lapis.on("remove", () => {
      peta.off("moveend", perbarui);
      if (hak) peta.attributionControl.removeAttribution(hak);
      hak = "";
    });
    kontrol.addBaseLayer(lapis, g.nama);
    let pilihan: string | null = null;
    try { pilihan = localStorage.getItem(KUNCI_DASAR); } catch { /* mode privat */ }
    if (pilihan === g.nama) {
      for (const d of Object.values(dasar)) d.remove();
      lapis.addTo(peta);
    }
  }
}

/** Tombol "cek zona lokasi saya": teks MAGMA ditampilkan apa adanya di titik pengguna. */
function cekLokasi(L: typeof import("leaflet"), peta: import("leaflet").Map, tombol: HTMLButtonElement) {
  let penanda: import("leaflet").CircleMarker | null = null;
  const tampil = (di: import("leaflet").LatLng, judul: string, isi: string) => {
    const kotak = L.DomUtil.create("div", "peta-zona");
    L.DomUtil.create("strong", "", kotak).textContent = judul;
    L.DomUtil.create("p", "", kotak).textContent = isi;
    L.DomUtil.create("small", "", kotak).textContent = "Sumber: MAGMA Indonesia, PVMBG. Lokasi dipakai sekali untuk bertanya dan tidak disimpan.";
    L.popup({ maxWidth: 260 }).setLatLng(di).setContent(kotak).openOn(peta);
  };
  tombol.onclick = () => {
    if (!navigator.geolocation) return tampil(peta.getCenter(), "Lokasi tidak tersedia", "Perangkat ini tidak bisa memberi lokasi.");
    tombol.disabled = true;
    tombol.textContent = "Mencari lokasi…";
    const selesai = () => { tombol.disabled = false; tombol.textContent = "Cek zona lokasi saya"; };
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        const di = L.latLng(coords.latitude, coords.longitude);
        const r = await fetch("/api/zona", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(di) }).catch(() => null);
        const hasil = r?.ok ? ((await r.json().catch(() => null)) as { teks: string | null } | null) : null;
        selesai();
        penanda?.remove();
        penanda = L.circleMarker(di, { radius: 8, color: "#fff", weight: 3, fillColor: "#241c17", fillOpacity: 1 }).addTo(peta);
        peta.setView(di, Math.max(peta.getZoom(), 13));
        if (!hasil) tampil(di, "Belum bisa diperiksa", "MAGMA tidak bisa dihubungi. Coba lagi, atau tanya petugas.");
        else tampil(di, hasil.teks ? "Zona rawan di lokasimu" : "Tidak ada data zona di titik ini", hasil.teks ?? "Bukan berarti aman. Ikuti arahan petugas.");
      },
      () => { selesai(); tampil(peta.getCenter(), "Lokasi tidak bisa dibaca", "Izinkan akses lokasi untuk situs ini, lalu coba lagi."); },
      { enableHighAccuracy: true, timeout: 15_000, maximumAge: 60_000 },
    );
  };
}

const ambil = async <T,>(url: string): Promise<T | null> => {
  const r = await fetch(url).catch(() => null);
  return r?.ok ? ((await r.json().catch(() => null)) as T | null) : null;
};

/** Posisi gunung dan level aktivitas dari pesan PVMBG. Teks level apa adanya, warnanya netral. */
function pasangGunung(L: typeof import("leaflet"), peta: import("leaflet").Map, cap: DataCap, baris: HTMLElement | null, denganPenanda: boolean) {
  const { teks, terbit } = cap.level!;
  if (baris) {
    baris.textContent = `Semeru: ${teks} · pesan PVMBG ${tanggalJamWib(terbit)}`;
    baris.hidden = false;
  }
  if (!denganPenanda || !cap.puncak) return;
  const isi = L.DomUtil.create("div", "peta-zona");
  L.DomUtil.create("strong", "", isi).textContent = "Gunung Semeru";
  L.DomUtil.create("p", "", isi).textContent = `Tingkat aktivitas: ${teks}`;
  L.DomUtil.create("small", "", isi).textContent = `Dari pesan PVMBG terbit ${tanggalJamWib(terbit)}. Sumber: MAGMA Indonesia.`;
  const icon = L.divIcon({ className: "", iconSize: [0, 0], html: '<div class="pin-gunung"><b>▲</b><small></small></div>' });
  const penanda = L.marker([cap.puncak.lat, cap.puncak.lng], { icon, zIndexOffset: 1000, title: `Gunung Semeru, ${teks}` }).bindPopup(isi).addTo(peta);
  const label = penanda.getElement()?.querySelector("small");
  if (label) label.textContent = `Semeru · ${teks}`;
}

/**
 * Untuk semua peta: pilihan peta dasar, lapisan KRB (BIG), area pesan CAP PVMBG (MAGMA), dan cek zona lokasi.
 * CALDERA tidak menghitung zona. `bisaDiklik: false` untuk peta yang dipakai memilih titik. Lapisan gagal dimuat = peta biasa.
 */
export async function pasangLapisan(L: typeof import("leaflet"), peta: import("leaflet").Map, { bisaDiklik = true, penandaGunung = true } = {}) {
  let dibuang = false;
  peta.once("unload", () => { dibuang = true; });
  const dasar = pasangDasar(L, peta);
  const kontrol = L.control.layers(dasar, undefined, { collapsed: true }).addTo(peta);
  void pasangGoogle(L, peta, kontrol, dasar, () => dibuang);
  const semua = L.featureGroup();

  // Keterangan ditaruh di bawah peta, bukan di atasnya, supaya peta kecil di HP tidak tertutup.
  const kotak = L.DomUtil.create("div", "peta-catatan");
  peta.getContainer().after(kotak);
  peta.once("unload", () => kotak.remove());
  const gunung = L.DomUtil.create("strong", "", kotak);
  gunung.hidden = true;
  L.DomUtil.create("span", "", kotak).textContent = "Di luar zona bukan berarti aman.";
  const lokasi = L.DomUtil.create("button", "", kotak);
  lokasi.type = "button";
  lokasi.textContent = "Cek zona lokasi saya";
  cekLokasi(L, peta, lokasi);
  const lihat = L.DomUtil.create("button", "", kotak);
  lihat.type = "button";
  lihat.textContent = "Lihat seluruh zona";
  lihat.hidden = true;
  lihat.onclick = () => peta.fitBounds(semua.getBounds(), { padding: [20, 20] });
  const resmi = L.DomUtil.create("a", "", kotak);
  resmi.href = PETA_KRB;
  resmi.target = "_blank";
  resmi.rel = "noopener noreferrer";
  resmi.textContent = "Peta KRB resmi";

  const adaZona = () => { lihat.hidden = false; };
  // Tiap sumber tampil begitu datang; yang lambat tidak menahan yang lain.
  const pasangKrb = async () => {
    const krb = await ambil<{ zona: ZonaKrb[] }>("/api/peta-krb");
    if (dibuang || !krb?.zona.length) return;
    const pane = peta.getPane("krb") ?? peta.createPane("krb");
    pane.style.zIndex = "350"; // tetap di bawah garis ruas dan penanda, juga setelah dimatikan-nyalakan
    const lapis = L.geoJSON(krb.zona as never, {
      pane: "krb",
      interactive: bisaDiklik,
      style: (f) => ({ color: "#6b4226", weight: 1.5, ...ISI[(f as unknown as ZonaKrb).properties.zona] }),
      onEachFeature: (f, l) => {
        if (!bisaDiklik) return;
        const { zona, keterangan, terbit } = (f as unknown as ZonaKrb).properties;
        const isi = L.DomUtil.create("div", "peta-zona");
        L.DomUtil.create("strong", "", isi).textContent = `Kawasan Rawan Bencana (KRB) ${ROMAWI[zona]}`;
        L.DomUtil.create("p", "", isi).textContent = keterangan;
        L.DomUtil.create("small", "", isi).textContent = `Sumber: Badan Informasi Geospasial (Satu Peta)${terbit ? `, peta terbit ${terbit}` : ""}. Di luar zona bukan berarti aman.`;
        l.bindPopup(isi, { maxWidth: 260 });
      },
    } as import("leaflet").GeoJSONOptions);
    const terbit = krb.zona[0].properties.terbit;
    kontrol.addOverlay(lapis, `Kawasan rawan bencana (BIG${terbit ? `, ${terbit}` : ""})`);
    lapis.addTo(peta).addTo(semua);
    peta.attributionControl.addAttribution("KRB: BIG");
    adaZona();
  };
  const pasangCap = async () => {
    const cap = await ambil<DataCap>("/api/area-cap");
    if (dibuang || !cap) return;
    if (cap.level) pasangGunung(L, peta, cap, gunung, penandaGunung);
    const area = cap.area;
    if (!area) return;
    // Garis putih di bawah garis gelap supaya terbaca di peta jalan maupun citra satelit.
    const lapis = L.featureGroup();
    for (const gaya of [{ color: "#fff", weight: 4 }, { color: "#241c17", weight: 1.5, dashArray: "6 4" }]) {
      const o = { ...gaya, interactive: false, fill: false };
      for (const p of area.polygon) L.polygon(p, o).addTo(lapis);
      for (const c of area.lingkaran) L.circle([c.lat, c.lng], { ...o, radius: c.km * 1000 }).addTo(lapis);
    }
    kontrol.addOverlay(lapis, `Area pesan CAP PVMBG (${tanggalJamWib(area.terbit)})`);
    lapis.addTo(peta).addTo(semua);
    peta.attributionControl.addAttribution("CAP: MAGMA Indonesia, PVMBG");
    adaZona();
  };
  await Promise.all([pasangKrb(), pasangCap()]);
}
