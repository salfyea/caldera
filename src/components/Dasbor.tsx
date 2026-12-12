"use client";

import type { ReactNode } from "react";
import { useData } from "@/lib/useData";
import { Navigasi } from "./Navigasi";

export function Dasbor({ judul, atas, aksi, children }: { judul: string; atas?: ReactNode; aksi?: ReactNode; children: ReactNode }) {
  const { data } = useData<{ peran: string; nama: string }>("/api/auth/saya");
  return (
    <div className="dasbor">
      <Navigasi peran={data?.peran ?? ""} nama={data?.nama} />
      <main className="isi-dasbor">
        <header style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: 12 }}>
          <div style={{ display: "grid", gap: 4 }}>
            {atas && <p className="label">{atas}</p>}
            <h1 style={{ fontSize: 34 }}>{judul}</h1>
          </div>
          {aksi && <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>{aksi}</div>}
        </header>
        {children}
      </main>
    </div>
  );
}
