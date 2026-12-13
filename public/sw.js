// Service worker CALDERA (T-15): luring untuk Kabar Warga dan halaman kepala dusun.
// - halaman /w/* dan /k/*: jaringan dulu (maks 5 detik), cadangan dari simpanan
// - aset (/_next/static, huruf, gambar): simpanan dulu
// - data /api/*: TIDAK disimpan di sini, supaya kabar lama tidak pernah tampil sebagai kabar baru.
//   Cadangan luring data ada di halaman (localStorage) dengan jam simpannya.
// - halaman meminta SIMPAN begitu dibuka, jadi satu kali buka sudah cukup untuk luring.
// POST tidak pernah di-cache.
const VERSI = "caldera-v12";
const ASET = /^\/(_next\/static|fonts|kenti|rute)\/|^\/(manifest\.webmanifest|logo\.svg|icon-(192|512)\.png)$/;
const HALAMAN = /^\/(k|w)\/|^\/(siaga|cari)$/;

// Halaman luring versi lama masih memakai URL tanpa versi. Perbarui hanya aset merek.
self.addEventListener("install", (e) => {
  e.waitUntil(Promise.allSettled([
    self.skipWaiting(),
    ...["/logo.svg", "/manifest.webmanifest"].map(async (url) => {
      const cache = await caches.open(VERSI);
      if (await cache.match(url)) await cache.add(new Request(url, { cache: "reload" }));
    }),
  ]));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSI).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

async function simpan(req, res) {
  if (res && res.ok) (await caches.open(VERSI)).put(req, res.clone());
  return res;
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  // Next dev memakai URL aset yang sama untuk isi yang berubah; jangan simpan JS pengembangan.
  if (location.hostname === "localhost" && url.pathname.startsWith("/_next/")) return;
  if (url.pathname.endsWith("/notifikasi") || url.pathname.endsWith("/preferensi") || url.pathname.startsWith("/api/")) return;

  if (ASET.test(url.pathname)) {
    e.respondWith(caches.match(req).then((c) => c || fetch(req).then((r) => simpan(req, r))));
    return;
  }
  if (req.mode === "navigate" && HALAMAN.test(url.pathname)) {
    // Sinyal lemah bisa menggantung lama; setelah 5 detik pakai simpanan.
    const jaringan = fetch(req).then((r) => simpan(req, r));
    const cadangan = () => caches.match(req, { ignoreSearch: true });
    e.respondWith(
      Promise.race([jaringan, new Promise((_, tolak) => setTimeout(tolak, 5000))])
        .catch(() => cadangan().then((c) => c || jaringan)),
    );
  }
});

self.addEventListener("message", (e) => {
  if (e.data?.jenis !== "SIMPAN" || !Array.isArray(e.data.url)) return;
  e.waitUntil(
    caches.open(VERSI).then((c) =>
      Promise.all(
        e.data.url.slice(0, 80).map(async (u) => {
          const url = new URL(u, self.location.origin);
          if (url.origin !== self.location.origin) return;
          const aset = ASET.test(url.pathname);
          if (!aset && !HALAMAN.test(url.pathname)) return;
          if (aset && (await c.match(url.href))) return;
          const r = await fetch(url.href).catch(() => null);
          if (r?.ok) await c.put(url.href, r);
        }),
      ),
    ),
  );
});

self.addEventListener("push", (e) => {
  let payload = {};
  try { payload = e.data ? e.data.json() : {}; } catch { payload = {}; }
  const title = String(payload.title || "Kabar CALDERA");
  const body = String(payload.body || "Ada kabar baru. Buka aplikasi untuk membaca.");
  const url = String(payload.url || "/");
  e.waitUntil(Promise.all([
    self.registration.showNotification(title, { body, icon: "/icon-192.png?v=kenti", badge: "/icon-192.png?v=kenti", tag: "caldera-kabar", renotify: true, requireInteraction: true, vibrate: [500, 200, 500, 200, 800], data: { url } }),
    // Halaman yang sedang terbuka langsung memuat kabarnya, tanpa menunggu ketukan.
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((ws) => ws.forEach((w) => w.postMessage({ jenis: "KABAR_BARU" }))),
  ]));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = new URL(e.notification.data?.url || "/", self.location.origin);
  if (url.origin !== self.location.origin) return;
  e.waitUntil(self.clients.openWindow(url.toString()));
});
