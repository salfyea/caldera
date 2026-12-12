// Service worker CALDERA (T-15): luring untuk Kabar Warga dan halaman kepala dusun.
// - aset /_next/static: cache-first
// - /api/warga/* dan /api/kades/* (GET): stale-while-revalidate (kabar terakhir tetap terbuka)
// - halaman /w/* dan /k/*: network-first, cadangan dari cache
// POST tidak pernah di-cache.
const VERSI = "caldera-v4";

self.addEventListener("install", () => self.skipWaiting());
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
  if (url.pathname.endsWith("/notifikasi") || url.pathname.endsWith("/preferensi") || url.pathname.startsWith("/api/push/")) return;

  if (/^\/(fonts|kenti|pola)\//.test(url.pathname) || url.pathname.startsWith("/_next/static/") || url.pathname === "/manifest.webmanifest") {
    e.respondWith(caches.match(req).then((c) => c || fetch(req).then((r) => simpan(req, r))));
    return;
  }
  if (url.pathname.startsWith("/api/warga/") || url.pathname.startsWith("/api/kades/")) {
    e.respondWith(
      caches.match(req).then((c) => {
        const jaringan = fetch(req).then((r) => simpan(req, r)).catch(() => c);
        return c || jaringan;
      }),
    );
    return;
  }
  if (req.mode === "navigate" && (url.pathname.startsWith("/w/") || url.pathname.startsWith("/k/"))) {
    e.respondWith(fetch(req).then((r) => simpan(req, r)).catch(() => caches.match(req)));
  }
});

self.addEventListener("push", (e) => {
  let payload = {};
  try { payload = e.data ? e.data.json() : {}; } catch { payload = {}; }
  const title = String(payload.title || "Kabar CALDERA");
  const body = String(payload.body || "Ada kabar baru. Buka aplikasi untuk membaca.");
  const url = String(payload.url || "/");
  e.waitUntil(self.registration.showNotification(title, { body, icon: "/icon-192.png", badge: "/icon-192.png", tag: "caldera-kabar", renotify: true, requireInteraction: true, vibrate: [300, 100, 300, 100, 500], data: { url } }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = new URL(e.notification.data?.url || "/", self.location.origin);
  if (url.origin !== self.location.origin) return;
  e.waitUntil(self.clients.openWindow(url.toString()));
});
