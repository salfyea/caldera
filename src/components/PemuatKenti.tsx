"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import LatticeLoader from "@/components/rb/LatticeLoader";
import { Kenti, type Pose } from "@/components/Merek";

/**
 * Kenti yang bisa disentuh: mengikuti arah jari/kursor sedikit, melompat saat diketuk, dan ganti pose.
 * Dipakai di tirai pembuka dan layar memuat. Tidak pernah dipakai untuk menggambarkan status gunung.
 */
const GILIR: [Pose, string][] = [
  ["menunggu", "Sebentar, kabarnya sedang diambil"],
  ["melambai", "Halo, saya Kenti"],
  ["toa", "Teks resmi diteruskan utuh, tanpa diubah"],
  ["tanda-terima", "Tiap dusun menjawab dengan satu tombol"],
  ["senang", "Terima kasih sudah menunggu"],
];

function KentiHidup({ ukuran, pose, onKetuk }: { ukuran: number; pose: Pose; onKetuk?: () => void }) {
  const ref = useRef<HTMLButtonElement>(null);
  const [lompat, setLompat] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const gerak = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / innerWidth;
      const dy = (e.clientY - (r.top + r.height / 2)) / innerHeight;
      el.style.setProperty("--kx", `${(dx * 18).toFixed(1)}px`);
      el.style.setProperty("--ky", `${(dy * 10).toFixed(1)}px`);
      el.style.setProperty("--kr", `${(dx * 8).toFixed(1)}deg`);
    };
    addEventListener("pointermove", gerak, { passive: true });
    return () => removeEventListener("pointermove", gerak);
  }, []);
  return (
    <button
      ref={ref}
      type="button"
      className="kenti-hidup"
      data-lompat={lompat % 2}
      aria-label="Ketuk Kenti"
      onClick={() => { setLompat((n) => n + 1); onKetuk?.(); }}
    >
      <span key={lompat} className="kenti-hidup-badan"><Kenti pose={pose} ukuran={ukuran} /></span>
      <span className="kenti-hidup-bayang" aria-hidden="true" />
    </button>
  );
}

/** Layar memuat di dalam halaman: tanpa jeda buatan, hilang begitu data datang. */
export function LayarMemuat({ teks = "Memuat kabar", ukuran = 120 }: { teks?: string; ukuran?: number }) {
  const [i, setI] = useState(0);
  const [pose, kata] = i === 0 ? ["menunggu" as Pose, teks] : GILIR[i % GILIR.length];
  return (
    <div className="layar-memuat" role="status" aria-live="polite">
      <KentiHidup ukuran={ukuran} pose={pose} onKetuk={() => setI((n) => n + 1)} />
      <p className="pil-kenti">
        <span aria-hidden="true" style={{ display: "inline-flex" }}><LatticeLoader pattern="snake" grid={3} cellSize={4} gap={2} color="currentColor" label="" fontSize={0} showTimer={false} /></span>
        <span>{kata}</span>
      </p>
    </div>
  );
}

const LAJUR = 12; // 12 lajur = 12 dusun, ciri merek
const DURASI = 1150;
const JEDA = 55;
const lunak = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);

function poligon(t: number) {
  const titik = ["0% 0%"];
  for (let i = 0; i < LAJUR; i++) {
    const p = lunak(Math.min(1, Math.max(0, (t - i * JEDA) / (DURASI - (LAJUR - 1) * JEDA))));
    const h = ((1 - p) * 100).toFixed(2);
    titik.push(`${((i * 100) / LAJUR).toFixed(3)}% ${h}%`, `${(((i + 1) * 100) / LAJUR).toFixed(3)}% ${h}%`);
  }
  titik.push("100% 0%");
  return `polygon(${titik.join(",")})`;
}

// Berjalan sebelum paint: lewati tirai bila sudah tampil di sesi ini atau pengguna mengurangi gerak.
const SKRIP_AWAL = `try{if(location.search.indexOf("tirai=tahan")<0&&(sessionStorage.getItem("caldera:tirai")==="1"||matchMedia("(prefers-reduced-motion: reduce)").matches))document.documentElement.classList.add("tanpa-tirai")}catch(e){}`;

/**
 * Tirai pembuka halaman perkenalan. Hanya di "/" dan sekali per sesi: halaman warga dan kepala dusun
 * tidak pernah ditahan tirai, karena kabar harus secepatnya terbaca.
 */
export function TiraiPembuka() {
  // Dirender dari server supaya tidak ada kilasan halaman sebelum tirai muncul.
  const [tampil, setTampil] = useState(true);
  const [buka, setBuka] = useState(false);
  const [i, setI] = useState(0);
  const tirai = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (document.documentElement.classList.contains("tanpa-tirai")) { setTampil(false); return; }
    sessionStorage.setItem("caldera:tirai", "1");
  }, []);

  useEffect(() => {
    if (!tampil) return;
    document.documentElement.style.overflow = "hidden";
    const mulai = performance.now();
    let tunda = 0;
    const siap = () => { tunda = window.setTimeout(() => setBuka(true), Math.max(0, 1300 - (performance.now() - mulai))); };
    // ?tirai=tahan: tirai menunggu tombol Lewati (untuk memeriksa tampilan dan interaksi Kenti).
    if (location.search.includes("tirai=tahan")) { /* tunggu */ }
    else if (document.readyState === "complete") siap();
    else addEventListener("load", siap, { once: true });
    const lewati = (e: KeyboardEvent) => e.key === "Escape" && setBuka(true);
    addEventListener("keydown", lewati);
    return () => { clearTimeout(tunda); removeEventListener("load", siap); removeEventListener("keydown", lewati); document.documentElement.style.overflow = ""; };
  }, [tampil]);

  const selesai = useCallback(() => { document.documentElement.style.overflow = ""; setTampil(false); }, []);

  useEffect(() => {
    if (!buka || !tirai.current) return;
    let awal = 0, raf = 0;
    const jalan = (t: number) => {
      awal ||= t;
      const d = t - awal;
      if (tirai.current) tirai.current.style.clipPath = poligon(d);
      if (d < DURASI) raf = requestAnimationFrame(jalan);
      else selesai();
    };
    const tunda = setTimeout(() => { raf = requestAnimationFrame(jalan); }, 380);
    return () => { clearTimeout(tunda); cancelAnimationFrame(raf); };
  }, [buka, selesai]);

  if (!tampil) return null;
  const [pose, kata] = buka ? (["senang", "Silakan masuk"] as [Pose, string]) : GILIR[i % GILIR.length];
  return (
    <div className="tirai" data-buka={buka ? "1" : "0"}>
      <script dangerouslySetInnerHTML={{ __html: SKRIP_AWAL }} />
      <div ref={tirai} className="tirai-kain" style={{ clipPath: poligon(0) }}>
        <div className="tirai-isi">
          <KentiHidup ukuran={150} pose={pose} onKetuk={() => setI((n) => n + 1)} />
          <p className="pil-kenti terang" role="status">
            {!buka && <span aria-hidden="true" style={{ display: "inline-flex" }}><LatticeLoader pattern="snake" grid={3} cellSize={4} gap={2} color="currentColor" label="" fontSize={0} showTimer={false} /></span>}
            <span>{i === 0 && !buka ? "Menyiapkan CALDERA" : kata}</span>
          </p>
          <span className="tirai-titik" aria-hidden="true">{Array.from({ length: LAJUR }, (_, n) => <i key={n} />)}</span>
        </div>
      </div>
      {!buka && <button type="button" className="tirai-lewati" onClick={() => setBuka(true)}>Lewati</button>}
    </div>
  );
}
