"use client";

import Link from "next/link";
import { useState } from "react";
import { IsianAngka } from "@/components/IsianAngka";
import { Kenti, Kepala } from "@/components/Merek";
import { LayarStatus } from "@/components/StatusMuat";
import { useKades } from "@/lib/useKades";
import { jamWib } from "@/lib/waktu";

/** SAAT-10: jumlah rumah tanpa HP yang diberi tahu langsung. Tanpa nama warga. */
export function IsianHalaman({ token }: { token: string }) {
  const { data, status, simpanIsian } = useKades(token);
  const [tersimpan, setTersimpan] = useState<string | null>(null);

  if (!data || status === "memuat" || status === "tidak-berlaku" || status === "galat") {
    return <LayarStatus status={status === "siap" || status === "luring" ? "memuat" : status} />;
  }

  const k = data.kejadianAktif;
  const waktu = tersimpan ?? data.isianManual?.waktu ?? null;

  return (
    <>
    <Kepala lebar atas={data.dusun.nama} judul="Warga tanpa HP" />
    <main className="halaman-peran">
      <div className="kolom-utama">
      <div className="urut tengah" style={{ alignContent: "start" }}>
        <Kenti pose="toa" ukuran={140} />
        <p style={{ margin: 0 }}>Catat jumlah rumah, bukan nama. Angka ini membantu BPBD memperkirakan berapa rumah yang sudah tahu kabarnya.</p>
      </div>
      </div>
      <div className="kolom-samping">
      {!k ? (
        <p className="kartu">Belum ada kabar baru, belum ada yang perlu dicatat.</p>
      ) : (
        <>
          <p className="kartu">
            Jumlah rumah yang sudah Bapak/Ibu beri tahu langsung (tanpa HP).
          </p>
          <IsianAngka
            awal={data.isianManual?.jumlahRumah ?? 0}
            max={data.dusun.jumlahRumah}
            onSimpan={async (n) => {
              const w = await simpanIsian(n);
              if (w) setTersimpan(w);
            }}
          />
          {waktu && <p role="status" className="catatan"><strong>Tersimpan pukul {jamWib(waktu)}</strong></p>}
        </>
      )}
      <Link className="tombol kedua" href={`/k/${token}`}>Kembali</Link>
      </div>
    </main>
    </>
  );
}
