"use client";

function kunciByte(s: string) {
  const nilai = s.replace(/-/g, "+").replace(/_/g, "/");
  return Uint8Array.from(atob(nilai.padEnd(Math.ceil(nilai.length / 4) * 4, "=")), (c) => c.charCodeAt(0));
}

/** Minta izin, daftarkan HP ini ke Web Push, simpan di server. Harus dipanggil dari ketukan pengguna. */
export async function aktifkanPush(pushEndpoint: string): Promise<void> {
  if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
    throw new Error("HP ini belum mendukung notifikasi. Di iPhone, pasang dulu ke layar utama lalu buka dari ikonnya.");
  }
  // Izin diminta paling awal: iPhone menolaknya bila didahului permintaan jaringan.
  if ((await Notification.requestPermission()) !== "granted") throw new Error("Izin notifikasi belum diberikan.");
  const { key } = await (await fetch("/api/push/key")).json();
  if (!key) throw new Error("Notifikasi belum diatur di server.");
  await navigator.serviceWorker.register("/sw.js?v=8");
  const reg = await navigator.serviceWorker.ready;
  const opsi = { userVisibleOnly: true, applicationServerKey: kunciByte(key) };
  const simpan = (s: PushSubscription) => fetch(pushEndpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(s.toJSON()) });
  let sub = await reg.pushManager.subscribe(opsi);
  let res = await simpan(sub);
  if (res.status === 403) {
    // HP ini sebelumnya terdaftar untuk penerima lain (mis. pindah dusun): buat langganan baru.
    await sub.unsubscribe();
    sub = await reg.pushManager.subscribe(opsi);
    res = await simpan(sub);
  }
  if (!res.ok) throw new Error("Notifikasi gagal disimpan. Periksa sinyal, lalu coba lagi.");
}
