"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useData } from "@/lib/useData";
import type { Pose } from "./Merek";
import { Navigasi } from "./Navigasi";
import { Sapa } from "./Sapa";

type Saya = { peran: string; nama: string; adaVar?: boolean };
// Diingat antarhalaman supaya menu tidak berkedip kosong setiap pindah halaman.
let terakhir: Saya | null = null;

export function Dasbor({ judul, atas, aksi, pose, sapa, children }: { judul: string; atas?: ReactNode; aksi?: ReactNode; pose?: Pose; sapa?: ReactNode; children: ReactNode }) {
  const { data } = useData<Saya>("/api/auth/saya");
  const [ingat, setIngat] = useState<Saya | null>(null);
  useEffect(() => {
    if (data) terakhir = data;
    setIngat(terakhir);
  }, [data]);
  const saya = data ?? ingat;
  return (
    <div className="dasbor">
      <Navigasi peran={saya?.peran ?? ""} nama={saya?.nama} adaVar={saya?.adaVar} />
      <main className="isi-dasbor">
        <header style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: 12 }}>
          <div style={{ display: "grid", gap: 4 }}>
            {atas && <p className="label">{atas}</p>}
            <h1 style={{ fontSize: 26 }}>{judul}</h1>
          </div>
          {aksi && <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>{aksi}</div>}
        </header>
        {sapa && <Sapa pose={pose ?? "melambai"} ukuran={64}>{sapa}</Sapa>}
        {children}
      </main>
    </div>
  );
}
