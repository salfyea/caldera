import { jamWib } from "@/lib/waktu";
import type { StatusMuat as S } from "@/lib/useKades";

/** Layar untuk keadaan non-normal: memuat, tautan tidak berlaku, galat. Tanpa detail teknis. */
export function LayarStatus({ status }: { status: Exclude<S, "siap" | "luring"> }) {
  return (
    <main className="halaman">
      {status === "memuat" && <p className="kartu" role="status">Memuat kabar…</p>}
      {status === "tidak-berlaku" && (
        <p className="kartu" role="alert"><strong>Tautan tidak berlaku. Hubungi admin desa.</strong></p>
      )}
      {status === "galat" && (
        <p className="kartu" role="alert">Kabar belum bisa dimuat. Periksa sinyal, lalu buka lagi tautan ini.</p>
      )}
    </main>
  );
}

export function PenandaLuring({ waktu }: { waktu: string | null }) {
  if (!waktu) return null;
  return (
    <p className="badge" role="status">
      Tanpa sinyal. Disimpan pukul {jamWib(waktu).replace(" WIB", "")} WIB
    </p>
  );
}
