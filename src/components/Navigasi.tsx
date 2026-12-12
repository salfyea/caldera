"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { kirim } from "@/lib/useData";
import { Ikon, type NamaIkon } from "./Ikon";
import { Merek } from "./Merek";

type Menu = [href: string, label: string, ikon: NamaIkon];
const BANTUAN: Menu = ["/relawan/dropping", "Catat bantuan", "kotak"];
const PETA: Menu = ["/bpbd", "Peta Diam", "peta"];
const DESA: Menu = ["/desa", "Dasbor desa", "rumah"];
const KABAR: Menu = ["/notifikasi", "Notifikasi", "lonceng"];
const PASCA: Menu[] = [["/bpbd/ruas", "Ruas jalan", "jalan"], ["/bpbd/opsi", "Opsi titik distribusi", "pin"]];
const MENU: Record<string, [grup: string, isi: Menu[]][]> = {
  R1: [["Sistem", [["/admin", "Admin", "roda"], ["/admin/pengiriman", "Pengiriman", "kirim"]]], ["Saat kejadian", [PETA]], ["Persiapan", [DESA, KABAR]]],
  R2: [["Saat kejadian", [PETA]], ["Pasca-bencana", PASCA], ["Lainnya", [KABAR]]],
  R3: [["Persiapan", [DESA]], ["Pasca-bencana", [BANTUAN]], ["Lainnya", [KABAR]]],
  R6: [["Pasca-bencana", [BANTUAN]], ["Lainnya", [KABAR]]],
};

export function Navigasi({ peran, nama }: { peran: string; nama?: string }) {
  const r = useRouter();
  const jalur = usePathname();
  return (
    <aside className="rel">
      <div style={{ padding: "0 6px" }}><Merek ukuran={26} /></div>
      <nav aria-label="Menu dasbor">
        {(MENU[peran] ?? []).map(([grup, isi]) => (
          <div key={grup} style={{ display: "contents" }}>
            <span className="grup">{grup}</span>
            {isi.map(([h, l, i]) => (
              <Link key={h} href={h} aria-current={jalur === h ? "page" : undefined}><Ikon nama={i} />{l}</Link>
            ))}
          </div>
        ))}
      </nav>
      <div className="saya">
        {nama && <strong style={{ display: "flex", alignItems: "center", gap: 8 }}><Ikon nama="orang" ukuran={16} />{nama}</strong>}
        <button type="button" onClick={async () => { await kirim("/api/auth/logout").catch(() => {}); r.push("/login"); }}><Ikon nama="keluar" ukuran={16} />Keluar</button>
      </div>
    </aside>
  );
}
