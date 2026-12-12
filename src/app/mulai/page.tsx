import Link from "next/link";
import type { Metadata } from "next";
import { Ikon } from "@/components/Ikon";
import { LanjutDusun } from "@/components/LanjutDusun";
import { Kenti, Kepala } from "@/components/Merek";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Mulai untuk warga | CALDERA" };

/** Satu tautan untuk dibagikan ke warga: pilih dusun, lalu perkenalan di halaman dusunnya. */
export default async function Page() {
  const dusun = await db.dusun.findMany({ orderBy: { urutanKirim: "asc" }, select: { kode: true, nama: true } });
  return (
    <>
      <Kepala atas="Untuk warga" judul="Pilih dusun Anda" kanan={<Kenti pose="melambai" ukuran={84} />} />
      <main className="halaman tumpuk">
        <LanjutDusun />
        {dusun.length === 0 && <p className="kartu">Belum ada daftar dusun.</p>}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10 }}>
          {dusun.map((d) => (
            <Link key={d.kode} className="tombol kedua" style={{ justifyContent: "flex-start", padding: "0 12px", fontSize: 14 }} href={`/w/${encodeURIComponent(d.kode)}`}>
              <Ikon nama="pin" />{d.nama.replace(/\s*\(fiktif\)/i, "").replace(/^Dusun\s+/i, "")}
            </Link>
          ))}
        </div>
        {dusun.length > 0 && <p className="kecil tengah">Nama dusun di demo ini fiktif.</p>}
      </main>
    </>
  );
}
