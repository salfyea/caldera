import Link from "next/link";
import type { Metadata } from "next";
import { Ikon } from "@/components/Ikon";
import { LanjutDusun } from "@/components/LanjutDusun";
import { MenuWarga } from "@/components/NavPil";
import "../beranda.css";
import { Kenti, Kepala } from "@/components/Merek";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Mulai untuk warga | CALDERA" };

/** Satu tautan untuk dibagikan ke warga: pilih dusun, lalu perkenalan di halaman dusunnya. */
export default async function Page() {
  const dusun = await db.dusun.findMany({ orderBy: { urutanKirim: "asc" }, select: { kode: true, nama: true } });
  return (
    <>
      <Kepala lebar atas="Untuk warga" judul="Pilih dusun Anda" kanan={<Kenti pose="melambai" ukuran={84} />} />
      <main className="halaman tumpuk halaman-lebar">
        <LanjutDusun />
        {dusun.length === 0 && <p className="kartu">Belum ada daftar dusun.</p>}
        <div className="grid-dusun">
          {dusun.map((d) => (
            <Link key={d.kode} href={`/w/${encodeURIComponent(d.kode)}`}>
              <Ikon nama="pin" />{d.nama.replace(/\s*\(fiktif\)/i, "").replace(/^Dusun\s+/i, "")}
            </Link>
          ))}
        </div>
        {dusun.length > 0 && <p className="kecil tengah">Nama dusun di demo ini fiktif.</p>}
      </main>
      <MenuWarga />
    </>
  );
}
