import { bacaKrb, urlKrbMalang, type ZonaKrb } from "@/lib/krbPeta";
import type { DataCap } from "@/lib/magma/area";
import { GOOGLE, PETA_GOOGLE, sesiGoogle } from "@/lib/petaGoogle";
import { tanggalJamWib } from "@/lib/waktu";

const PETA_KRB = "https://magma.esdm.go.id/v1/gunung-api/peta-kawasan-rawan-bencana";
const ROMAWI = { 1: "I", 2: "II", 3: "III" } as const;
// Warna yang lazim di peta KRB PVMBG: III merah, II merah muda, I kuning.
const ISI = { 1: { fillColor: "#f4d03f", fillOpacity: 0.34 }, 2: { fillColor: "#ef8aa0", fillOpacity: 0.42 }, 3: { fillColor: "#c0392b", fillOpacity: 0.45 } } as const;
const TEPI = { 1: "#a8860c", 2: "#b84d68", 3: "#7d1f16" } as const;
export const ZONA_KRB = ([3, 2, 1] as const).map((z) => ({ nama: `KRB ${ROMAWI[z]}`, warna: ISI[z].fillColor }));
const ESRI = "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";
const PETA_DASAR = [
  { nama: "Jalan (OpenStreetMap)", url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png", asli: 19, atribusi: "© OpenStreetMap contributors" },
  { nama: "Rupabumi Indonesia (BIG)", url: "https://geoservices.big.go.id/rbi/rest/services/BASEMAP/Rupabumi_Indonesia/MapServer/tile/{z}/{y}/{x}", asli: 16, atribusi: "© Badan Informasi Geospasial" },
  { nama: "Topografi (OpenTopoMap)", url: "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png", asli: 17, atribusi: "© OpenStreetMap contributors, SRTM · © OpenTopoMap (CC-BY-SA)" },
  { nama: "Citra satelit (Esri)", url: ESRI, asli: 17, atribusi: "Citra © Esri, Maxar, Earthstar Geographics" },
];
const KUNCI_DASAR = "caldera-peta-dasar";

type Legenda = { gaya: string; teks: string };

/** Tombol "Peta dasar" dan "Layer & legenda" beserta panelnya. Legenda langsung terbuka di peta yang lebar. */
function panel(L: typeof import("leaflet"), peta: import("leaflet").Map) {
  const akar = L.DomUtil.create("div", "peta-panel");
  L.DomEvent.disableClickPropagation(akar);
  L.DomEvent.disableScrollPropagation(akar);
  const baris = L.DomUtil.create("div", "peta-tombol", akar);
  const buat = (judul: string) => {
    const tombol = L.DomUtil.create("button", "", baris);
    tombol.type = "button";
    tombol.textContent = judul;
    const isi = L.DomUtil.create("div", "peta-isi", akar);
    isi.hidden = true;
    L.DomUtil.create("strong", "", isi).textContent = judul;
    return { tombol, isi };
  };
  const dasar = buat("Peta dasar");
  const lapis = buat("Layer & legenda");
  const semua = [dasar, lapis];
  const buka = (pilih: typeof dasar | null) => {
    for (const x of semua) {
      x.isi.hidden = x !== pilih;
      x.isi.style.maxHeight = `${Math.max(120, peta.getSize().y - 80)}px`;
      x.tombol.setAttribute("aria-expanded", String(x === pilih));
    }
    if (pilih === dasar) for (const img of dasar.isi.querySelectorAll<HTMLImageElement>("img[data-src]")) { img.src = img.dataset.src!; delete img.dataset.src; }
  };
  for (const x of semua) x.tombol.onclick = () => buka(x.isi.hidden ? x : null);
  // Di peta kecil panel legenda menutupi petanya, jadi dibiarkan tertutup.
  buka(peta.getSize().x >= 600 && peta.getSize().y >= 400 ? lapis : null);
  const Kontrol = L.Control.extend({ onAdd: () => akar });
  new Kontrol({ position: "topright" }).addTo(peta);
  const kisi = L.DomUtil.create("div", "peta-kisi", dasar.isi);
  const daftar = L.DomUtil.create("div", "peta-daftar", lapis.isi);

  /** Satu lapisan: kotak centang untuk menyala-matikan, diikuti keterangan warnanya. */
  const tambahLapis = (judul: string, isi: import("leaflet").Layer, legenda: Legenda[]) => {
    const butir = L.DomUtil.create("div", "peta-lapis", daftar);
    const label = L.DomUtil.create("label", "", butir);
    const centang = L.DomUtil.create("input", "", label);
    centang.type = "checkbox";
    centang.checked = true;
    centang.onchange = () => (centang.checked ? isi.addTo(peta) : isi.remove());
    L.DomUtil.create("span", "", label).textContent = judul;
    const ul = L.DomUtil.create("ul", "", butir);
    for (const l of legenda) {
      const li = L.DomUtil.create("li", "", ul);
      L.DomUtil.create("i", "", li).style.cssText = l.gaya;
      L.DomUtil.create("span", "", li).textContent = l.teks;
    }
  };
  return { kisi, tambahLapis };
}

/** Peta dasar sebagai kartu bergambar; pilihan terakhir diingat di peramban ini. */
function pasangDasar(L: typeof import("leaflet"), peta: import("leaflet").Map, kisi: HTMLElement) {
  let aktif: import("leaflet").TileLayer | null = null;
  let tersimpan: string | null = null;
  try { tersimpan = localStorage.getItem(KUNCI_DASAR); } catch { /* mode privat */ }
  const radio = `dasar-${Math.random().toString(36).slice(2)}`;

  const tambah = (nama: string, lapis: import("leaflet").TileLayer, url: string) => {
    const kartu = L.DomUtil.create("label", "peta-kartu", kisi);
    const img = L.DomUtil.create("img", "", kartu);
    img.alt = "";
    // Satu ubin di sekitar desa pilot sebagai contoh tampilan; dimuat saat panel dibuka.
    img.dataset.src = url.replace("{s}", "a").replace("{z}", "12").replace("{x}", "3334").replace("{y}", "2141");
    const pilih = L.DomUtil.create("input", "", kartu);
    pilih.type = "radio";
    pilih.name = radio;
    L.DomUtil.create("span", "", kartu).textContent = nama;
    const pakai = () => {
      aktif?.remove();
      aktif = lapis.addTo(peta);
      pilih.checked = true;
      // Saringan warna peta CALDERA tidak dipakai di citra satelit dan peta Google supaya warnanya asli.
      peta.getContainer().classList.toggle("warna-asli", nama.startsWith("Citra") || nama.includes("Google"));
    };
    pilih.onchange = () => {
      pakai();
      try { localStorage.setItem(KUNCI_DASAR, nama); } catch { /* mode privat */ }
    };
    if (nama === tersimpan || (!aktif && nama === PETA_DASAR[0].nama)) pakai();
  };
  for (const d of PETA_DASAR) tambah(d.nama, L.tileLayer(d.url, { maxZoom: 19, maxNativeZoom: d.asli, attribution: d.atribusi }), d.url);
  return tambah;
}

/** Tambah pilihan Google bila kuncinya ada dan diterima. */
async function pasangGoogle(L: typeof import("leaflet"), peta: import("leaflet").Map, tambah: (nama: string, lapis: import("leaflet").TileLayer, url: string) => void, hilang: () => boolean) {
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
    tambah(g.nama, lapis, `${GOOGLE}/v1/2dtiles/{z}/{x}/{y}?${isian}`);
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

const gayaZona = (f: ZonaKrb) => ({ color: TEPI[f.properties.zona], weight: 1.5, ...ISI[f.properties.zona] });

type Krb = { zona: ZonaKrb[]; sumber: string };
let krbSimpanan: Promise<Krb | null> | null = null;

/**
 * Peta Malang lebih teliti, tapi server di luar negeri tidak selalu bisa menjangkaunya.
 * Kalau server hanya punya cadangan BIG, peramban mencoba mengambil langsung dari geoportal (CORS dibuka).
 */
function ambilKrb() {
  return (krbSimpanan ??= (async () => {
    const dariServer = await ambil<Krb>("/api/peta-krb");
    if (dariServer?.sumber.startsWith("Geoportal")) return dariServer;
    const r = await fetch(urlKrbMalang("Semeru"), { signal: AbortSignal.timeout(8000) }).catch(() => null);
    const zona = r?.ok ? bacaKrb(await r.json().catch(() => null)) : [];
    return zona.length ? { zona, sumber: "Geoportal Kabupaten Malang, skala 1:25.000" } : dariServer;
  })());
}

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
  return penanda;
}

/**
 * Untuk semua peta: pilihan peta dasar, lapisan KRB (BIG), area pesan CAP PVMBG (MAGMA), dan cek zona lokasi.
 * CALDERA tidak menghitung zona. `bisaDiklik: false` untuk peta yang dipakai memilih titik. Lapisan gagal dimuat = peta biasa.
 */
export async function pasangLapisan(L: typeof import("leaflet"), peta: import("leaflet").Map, { bisaDiklik = true, penandaGunung = true } = {}) {
  let dibuang = false;
  peta.once("unload", () => { dibuang = true; });
  const { kisi, tambahLapis } = panel(L, peta);
  void pasangGoogle(L, peta, pasangDasar(L, peta, kisi), () => dibuang);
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
    const krb = await ambilKrb();
    if (dibuang || !krb?.zona.length) return;
    const pane = peta.getPane("krb") ?? peta.createPane("krb");
    pane.style.zIndex = "350"; // tetap di bawah garis ruas dan penanda, juga setelah dimatikan-nyalakan
    const lapis = L.geoJSON(krb.zona as never, {
      pane: "krb",
      interactive: bisaDiklik,
      style: (f) => gayaZona(f as unknown as ZonaKrb),
      onEachFeature: (f, l) => {
        if (!bisaDiklik) return;
        const { zona, keterangan, terbit } = (f as unknown as ZonaKrb).properties;
        const isi = L.DomUtil.create("div", "peta-zona");
        L.DomUtil.create("strong", "", isi).textContent = `Kawasan Rawan Bencana (KRB) ${ROMAWI[zona]}`;
        L.DomUtil.create("p", "", isi).textContent = keterangan;
        L.DomUtil.create("small", "", isi).textContent = `Sumber: ${krb.sumber}${terbit ? `, peta terbit ${terbit}` : ""}. Di luar zona bukan berarti aman.`;
        l.bindPopup(isi, { maxWidth: 260 });
      },
    } as import("leaflet").GeoJSONOptions);
    const terbit = krb.zona[0].properties.terbit;
    tambahLapis(`Kawasan rawan bencana${terbit ? ` (${terbit})` : ""}`, lapis, ([3, 2, 1] as const).map((z) => ({ gaya: `background:${ISI[z].fillColor}`, teks: `KRB ${ROMAWI[z]}` })));
    lapis.addTo(peta).addTo(semua);
    peta.attributionControl.addAttribution(`KRB: ${krb.sumber.split(",")[0]}`);
    adaZona();
  };
  const pasangCap = async () => {
    const cap = await ambil<DataCap>("/api/area-cap");
    if (dibuang || !cap) return;
    if (cap.level) {
      const penanda = pasangGunung(L, peta, cap, gunung, penandaGunung);
      if (penanda) tambahLapis("Gunung Semeru", penanda, [{ gaya: "background:#241c17;border-radius:50%", teks: cap.level.teks }]);
    }
    const area = cap.area;
    if (!area) return;
    // Garis putih di bawah garis gelap supaya terbaca di peta jalan maupun citra satelit.
    const lapis = L.featureGroup();
    for (const gaya of [{ color: "#fff", weight: 4 }, { color: "#241c17", weight: 1.5, dashArray: "6 4" }]) {
      const o = { ...gaya, interactive: false, fill: false };
      for (const p of area.polygon) L.polygon(p, o).addTo(lapis);
      for (const c of area.lingkaran) L.circle([c.lat, c.lng], { ...o, radius: c.km * 1000 }).addTo(lapis);
    }
    tambahLapis("Area pesan CAP PVMBG", lapis, [{ gaya: "background:none;border:0;border-top:3px dashed #241c17;height:0", teks: tanggalJamWib(area.terbit) }]);
    lapis.addTo(peta).addTo(semua);
    peta.attributionControl.addAttribution("CAP: MAGMA Indonesia, PVMBG");
    adaZona();
  };
  await Promise.all([pasangKrb(), pasangCap()]);
}

/** Versi terbatas untuk warga: hanya zona KRB dan posisi gunung, tanpa panel lapisan. */
export async function pasangLapisanRingkas(L: typeof import("leaflet"), peta: import("leaflet").Map) {
  let dibuang = false;
  peta.once("unload", () => { dibuang = true; });
  L.tileLayer(PETA_DASAR[0].url, { maxZoom: 19, attribution: PETA_DASAR[0].atribusi }).addTo(peta);
  const zona = async () => {
    const krb = await ambilKrb();
    if (dibuang || !krb?.zona.length) return;
    peta.createPane("krb").style.zIndex = "350";
    L.geoJSON(krb.zona as never, { pane: "krb", interactive: false, style: (f) => gayaZona(f as unknown as ZonaKrb) } as import("leaflet").GeoJSONOptions).addTo(peta);
    peta.attributionControl.addAttribution(`KRB: ${krb.sumber.split(",")[0]}`);
  };
  const gunung = async () => {
    const cap = await ambil<DataCap>("/api/area-cap");
    if (!dibuang && cap?.level) pasangGunung(L, peta, cap, null, true);
  };
  await Promise.all([zona(), gunung()]);
}
