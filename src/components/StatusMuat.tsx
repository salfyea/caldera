import { jamWib } from "@/lib/waktu";
import { Sapa } from "@/components/Sapa";
import type { StatusMuat as S } from "@/lib/useKades";
import { Ikon } from "./Ikon";
import { Kenti } from "./Merek";

/** Layar untuk keadaan non-normal: memuat, tautan tidak berlaku, galat. Tanpa detail teknis. */
export function LayarStatus({ status }: { status: Exclude<S, "siap" | "luring"> }) {
  if (status === "memuat") {
    return (
      <main className="halaman" aria-busy="true">
        <div className="kartu tumpuk">
          <div className="kerangka" style={{ width: "60%" }} />
          <div className="kerangka" />
          <div className="kerangka" style={{ height: 56, borderRadius: 14 }} />
        </div>
        <div role="status"><Sapa pose="menunggu">Memuat kabar…</Sapa></div>
      </main>
    );
  }
  return (
    <main className="halaman tengah" style={{ paddingTop: 40 }}>
      <Kenti pose="maaf" ukuran={180} alt="Kenti, maskot CALDERA, meminta maaf" />
      {status === "tidak-berlaku" ? (
        <h2 role="alert" style={{ fontSize: 26 }}>Tautan tidak berlaku. Hubungi admin desa.</h2>
      ) : (
        <p role="alert" style={{ margin: 0, fontSize: 18 }}>Kabar belum bisa dimuat. Periksa sinyal, lalu buka lagi tautan ini.</p>
      )}
    </main>
  );
}

export function PenandaLuring({ waktu }: { waktu: string | null }) {
  if (!waktu) return null;
  return (
    <p className="pita-gelap" role="status">
      <Ikon nama="jam" />
      Tanpa sinyal. Ini kabar tersimpan pukul {jamWib(waktu)}.
    </p>
  );
}
