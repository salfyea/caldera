"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { kirim } from "@/lib/useData";

const MENU: Record<string, [string, string][]> = {
  R1: [["/admin", "Admin"], ["/admin/pengiriman", "Pengiriman"], ["/bpbd", "Peta Diam"], ["/desa", "Desa"], ["/notifikasi", "Notifikasi"]],
  R2: [["/bpbd", "Peta Diam"], ["/bpbd/ruas", "Ruas jalan"], ["/bpbd/opsi", "Opsi titik"], ["/notifikasi", "Notifikasi"]],
  R3: [["/desa", "Desa"], ["/notifikasi", "Notifikasi"]],
  R6: [["/relawan/dropping", "Catat bantuan"], ["/notifikasi", "Notifikasi"]],
};

export function Navigasi({ peran }: { peran: string }) {
  const r = useRouter();
  return (
    <nav aria-label="Menu" style={{ display: "flex", gap: 12, flexWrap: "wrap", padding: "8px 16px", background: "#fff", borderBottom: "1px solid #d1d5db", alignItems: "center" }}>
      <strong>CALDERA</strong>
      {(MENU[peran] ?? []).map(([h, l]) => (
        <Link key={h} href={h} style={{ color: "#111827", fontWeight: 600, minHeight: 44, display: "inline-flex", alignItems: "center" }}>{l}</Link>
      ))}
      <button type="button" className="tombol kedua" style={{ width: "auto", minHeight: 44, marginLeft: "auto", fontSize: 16 }} onClick={async () => { await kirim("/api/auth/logout").catch(() => {}); r.push("/login"); }}>Keluar</button>
    </nav>
  );
}
