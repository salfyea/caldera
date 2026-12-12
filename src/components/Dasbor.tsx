"use client";

import type { ReactNode } from "react";
import { useData } from "@/lib/useData";
import { Navigasi } from "./Navigasi";

export function Dasbor({ judul, children }: { judul: string; children: ReactNode }) {
  const { data } = useData<{ peran: string; nama: string }>("/api/auth/saya");
  return (
    <>
      <Navigasi peran={data?.peran ?? ""} />
      <main style={{ maxWidth: 1200, margin: "0 auto", padding: 16, display: "grid", gap: 16 }}>
        <h1>{judul}</h1>
        {children}
      </main>
    </>
  );
}
