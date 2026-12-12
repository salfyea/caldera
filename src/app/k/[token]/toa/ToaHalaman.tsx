"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Atribusi } from "@/components/Atribusi";
import { Ikon } from "@/components/Ikon";
import { Kenti } from "@/components/Merek";
import { LayarStatus } from "@/components/StatusMuat";
import { TombolBesar } from "@/components/TombolBesar";
import { sha256Hex } from "@/lib/sha256";
import { useKades } from "@/lib/useKades";

const UKURAN = [32, 40, 48] as const;

/** SAAT-07: baca-keras untuk toa. Pembuka dan penutup dari server, teks resmi utuh. */
export function ToaHalaman({ token }: { token: string }) {
  const { data, status, kirimTanda } = useKades(token);
  const [tingkat, setTingkat] = useState(0);
  const [hidup, setHidup] = useState(false);
  const [hash, setHash] = useState<string | null | undefined>(undefined);
  const [galat, setGalat] = useState<string | null>(null);

  useEffect(() => {
    const s = Number(localStorage.getItem("caldera:toa:ukuran"));
    if (s >= 0 && s < UKURAN.length) setTingkat(s);
  }, []);

  const k = data?.kejadianAktif ?? null;
  useEffect(() => {
    if (k) sha256Hex(k.teksResmi).then(setHash);
  }, [k]);

  async function layarHidup() {
    try {
      const wl = (navigator as Navigator & { wakeLock?: { request: (t: "screen") => Promise<unknown> } }).wakeLock;
      if (!wl) return setGalat("HP ini belum mendukung layar tetap menyala.");
      await wl.request("screen");
      setHidup(true);
      setGalat(null);
    } catch {
      setGalat("Layar tidak bisa dikunci menyala.");
    }
  }

  function ukuran(n: number) {
    setTingkat(n);
    localStorage.setItem("caldera:toa:ukuran", String(n));
  }

  if (!data || status === "memuat" || status === "tidak-berlaku" || status === "galat") {
    return <LayarStatus status={status === "siap" || status === "luring" ? "memuat" : status} />;
  }
  if (!k) {
    return (
      <main className="halaman">
        <p className="kartu">Belum ada kabar baru.</p>
        <Link className="tombol kedua" href={`/k/${token}`}>Kembali</Link>
      </main>
    );
  }

  const cocok = hash ? hash === k.sha256 : null;
  const px = UKURAN[tingkat];

  return (
    <div style={{ background: "var(--permukaan)", minHeight: "100vh" }}>
      <header className="kepala">
        <div style={{ alignItems: "center" }}>
          <div><h1>Naskah Toa</h1><span className="bantu">Bacakan pelan dan jelas, ya.</span></div>
          <Kenti pose="toa" ukuran={72} />
        </div>
      </header>
      <main style={{ padding: 16, fontSize: px, lineHeight: 1.5, overflowWrap: "anywhere", maxWidth: 900, margin: "0 auto" }}>
        <p>{k.naskahToa.pembuka}</p>
        <p style={{ whiteSpace: "pre-wrap" }}>{k.teksResmi}</p>
        <p>{k.naskahToa.penutup}</p>
        <p className="kecil">
          Kode keutuhan: {k.sha256.slice(0, 8)}
          {cocok === true && " ✓ cocok dengan server"}
          {cocok === false && " ✗ tidak cocok, hubungi admin desa"}
        </p>
        <Atribusi atribusi={data.atribusi} />
      </main>
      <div style={{ position: "sticky", bottom: 0, background: "var(--permukaan)", borderTop: "1px solid var(--garis)" }}>
        <div className="halaman">
          {galat && <p className="galat" role="alert">{galat}</p>}
          <div style={{ display: "flex", gap: 8 }}>
            {UKURAN.map((u, i) => (
              <TombolBesar key={u} varian={i === tingkat ? "utama" : "kedua"} className="kecil-t" style={{ fontSize: 14 + i * 4 }} aria-pressed={i === tingkat} aria-label={`Ukuran huruf ${i + 1}`} onClick={() => ukuran(i)}>A</TombolBesar>
            ))}
            <TombolBesar varian="kedua" className="kecil-t" style={{ marginLeft: "auto" }} onClick={layarHidup} disabled={hidup}>
              {hidup ? "Layar menyala" : "Layar jangan mati"}
            </TombolBesar>
          </div>
          <TombolBesar
            disabled={k.tandaSaya === "DIUMUMKAN" || status === "luring"}
            ikon={<Ikon nama="centang2" ukuran={24} />}
            onClick={() => kirimTanda("DIUMUMKAN").catch(() => setGalat("Belum tersimpan. Periksa sinyal."))}
          >
            {k.tandaSaya === "DIUMUMKAN" ? "Sudah tercatat diumumkan" : "Sudah saya umumkan"}
          </TombolBesar>
          <Link className="tombol kedua" href={`/k/${token}`}>Kembali</Link>
        </div>
      </div>
    </div>
  );
}
