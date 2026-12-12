"use client";

import { Dasbor } from "@/components/Dasbor";
import { useData } from "@/lib/useData";

export default function Page() {
  const k = useData<{ jumlah: number; batas: number; login: { adaToken: boolean; gagalBeruntun: number; dihentikan: boolean } }>("/api/admin/kuota", 10);
  return (
    <Dasbor judul="Admin sistem">
      <section className="kartu tumpuk">
        <h2 style={{ margin: 0, fontSize: 20 }}>Kuota API MAGMA hari ini</h2>
        {k.data ? (
          <>
            <div style={{ fontSize: 40, fontWeight: 800 }}>{k.data.jumlah} <span style={{ fontSize: 16, fontWeight: 400 }}>dari batas {k.data.batas} (target &lt; 3.000)</span></div>
            <p style={{ margin: 0 }}>Token tersimpan: {k.data.login.adaToken ? "ya" : "belum"} · Gagal login beruntun: {k.data.login.gagalBeruntun}</p>
            {k.data.login.dihentikan && <p className="galat" role="alert">Login dihentikan setelah 3 kegagalan. Periksa kredensial di .env lalu reset manual.</p>}
          </>
        ) : <p>{k.galat?.pesan ?? "Memuat…"}</p>}
      </section>
    </Dasbor>
  );
}
