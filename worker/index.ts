// Worker terpisah dari web (bukan serverless): polling MAGMA sesuai A9.1 + tick eskalasi tiap 15 detik.
import { prosesEskalasi } from "../src/lib/eskalasi";
import { bacaCache, simpanCache } from "../src/lib/magma/cache";
import { LoginDihentikan, magmaFetch, TerlaluSering } from "../src/lib/magma/client";
import { ekstrakStatus, ekstrakVen } from "../src/lib/magma/ekstrak";
import { bacaVarTerbaru } from "../src/lib/magma/var";
import { berubah, buatKejadian } from "../src/lib/magma/kejadian";
import { KuotaHabis } from "../src/lib/magma/quota";
import { JADWAL_DETIK, JALUR } from "./jadwal";
import { kirimKejadian } from "../src/lib/sms/proses";
import { db } from "../src/lib/db";
import { ambilCap, bacaFeedCap, bacaPesanCap } from "../src/lib/magma/cap";
import { prosesPengiriman } from "../src/lib/notifikasi/kirim";

const TICK_MS = 15_000;
const tunggu: Record<string, number> = {}; // epoch ms: jangan panggil sebelum ini (Retry-After)

async function poll(nama: keyof typeof JALUR, interval: number) {
  const path = JALUR[nama];
  if (!path || (tunggu[nama] ?? 0) > Date.now()) return;
  try {
    const baru = await magmaFetch(path, { penting: nama === "statusDate" || nama === "venLatest" });
    const lama = await bacaCache(nama);
    await simpanCache(nama, baru, interval);
    if (nama === "var" && lama && berubah(lama.data, baru)) {
      const laporan = bacaVarTerbaru(baru, process.env.MAGMA_KODE_GUNUNG || "SMR");
      if (!laporan?.rekomendasiResmi) return;
      const { kejadian, baru: dibuat } = await buatKejadian({
        sumber: "var", idSumber: laporan.nomorLaporan, teksResmi: laporan.rekomendasiResmi,
        teksResmiUtuh: true, status: "ACTUAL", tanggalAsliData: laporan.tanggal,
      });
      if (dibuat) {
        console.log("[worker] kejadian baru dari VAR");
        await kirimKejadian(kejadian.id);
      }
    }
    if ((nama === "statusDate" || nama === "venLatest") && lama && berubah(lama.data, baru)) {
      const gunung = process.env.MAGMA_GUNUNG_DEMO || "Semeru";
      const e = nama === "statusDate" ? ekstrakStatus(baru, gunung) : ekstrakVen(baru, gunung);
      if (!e) return; // perubahan bukan untuk gunung demo (atau bentuk tak dikenal): tidak ada kejadian
      // Status/letusan adalah pemicu. Isi pesan diambil dari rekomendasi VAR utuh.
      await poll("var", JADWAL_DETIK.var);
      terakhir.var = Date.now();
    }
  } catch (e) {
    if (e instanceof TerlaluSering) tunggu[nama] = Date.now() + e.tungguDetik * 1000;
    else if (e instanceof KuotaHabis || e instanceof LoginDihentikan) console.warn(`[worker] ${nama}: ${e.message}`);
    else console.error(`[worker] ${nama}: ${e instanceof Error ? e.message : "galat"}`);
  }
}

async function pollCap() {
  const endpoint = "https://vsi.esdm.go.id/data/api/public/cap/feed";
  try {
    const feed = bacaFeedCap(await ambilCap(endpoint));
    const lama = await bacaCache("capFeed");
    if (lama) {
      const pernah = new Set((lama.data as { id: string }[]).map((x) => x.id));
      const gunung = process.env.MAGMA_GUNUNG_DEMO || "Semeru";
      for (const entri of feed) {
        if (pernah.has(entri.id) || !entri.judul.toLowerCase().startsWith(gunung.toLowerCase())) continue;
        const pesan = bacaPesanCap(await ambilCap(entri.url), gunung);
        if (!pesan) continue;
        const { kejadian, baru } = await buatKejadian({
          sumber: "CAP", idSumber: pesan.id, teksResmi: pesan.teksResmi,
          teksResmiUtuh: true, status: "ACTUAL", tanggalAsliData: pesan.tanggal,
        });
        if (baru) await kirimKejadian(kejadian.id);
      }
    }
    await simpanCache("capFeed", feed, JADWAL_DETIK.capFeed);
  } catch (e) {
    console.error("[worker] CAP:", e instanceof Error ? e.message : "galat");
  }
}

let terakhir: Record<string, number> = {};
async function tick() {
  const now = Date.now();
  const offline = !!process.env.MAGMA_OFFLINE_SNAPSHOT;
  for (const n of (offline ? [] : ["statusDate", "venLatest", "var"]) as (keyof typeof JALUR)[]) {
    const iv = JADWAL_DETIK[n];
    if (now - (terakhir[n] ?? 0) >= iv * 1000) {
      terakhir[n] = now;
      await poll(n, iv);
    }
  }
  if (!offline && now - (terakhir.capFeed ?? 0) >= JADWAL_DETIK.capFeed * 1000) {
    terakhir.capFeed = now;
    await pollCap();
  }
  // Ulangi kiriman yang terputus bila proses mati di tengah pengiriman.
  const belumLama = new Date(now - 24 * 3600_000);
  const aktif = await db.kejadian.findMany({ where: { status: "ACTUAL", teksResmiUtuh: true, dibuatPada: { gte: belumLama } }, select: { id: true } });
  for (const k of aktif) {
    await kirimKejadian(k.id).catch((e) => console.error("[worker] sms:", e instanceof Error ? e.message : "galat"));
  }
  await prosesEskalasi().catch((e) => console.error("[worker] eskalasi:", e instanceof Error ? e.message : "galat"));
  await prosesPengiriman().catch((e) => console.error("[worker] notifikasi:", e instanceof Error ? e.message : "galat"));
}

const timer = setInterval(() => void tick(), TICK_MS);
void tick();
console.log(process.env.MAGMA_OFFLINE_SNAPSHOT ? "[worker] hidup: arsip lokal, polling MAGMA/CAP nonaktif" : "[worker] hidup: polling MAGMA/CAP aktif");

function berhenti() {
  clearInterval(timer);
  console.log("[worker] berhenti");
  process.exit(0);
}
process.on("SIGTERM", berhenti);
process.on("SIGINT", berhenti);
