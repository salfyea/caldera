"use client";

import Link from "next/link";
import { Dasbor } from "@/components/Dasbor";
import { useData } from "@/lib/useData";

export default function Page() {
  const k = useData<{ jumlah: number; batas: number; modeData: "ARSIP_LOKAL" | "MAGMA_LANGSUNG"; login: { adaToken: boolean; gagalBeruntun: number; dihentikan: boolean; loginBerikutnya: string | null } }>("/api/admin/kuota", 10);
  const audit = useData<{ log: { id: string; siapa: string; tindakan: string; objek: string; waktu: string }[] }>("/api/admin/audit?ambil=30", 10);
  return (
    <Dasbor judul="Admin sistem">
      <section className="kartu tumpuk">
        <h2 style={{ margin: 0, fontSize: 20 }}>Kuota API MAGMA hari ini</h2>
        {k.data ? (
          <>
            {k.data.modeData === "ARSIP_LOKAL" && <p className="badge" style={{ margin: 0 }}>Arsip historis lokal · polling MAGMA/CAP mati</p>}
            <div style={{ fontSize: 40, fontWeight: 800 }}>{k.data.jumlah} <span style={{ fontSize: 16, fontWeight: 400 }}>dari batas {k.data.batas} (target &lt; 3.000)</span></div>
            <p style={{ margin: 0 }}>Token tersimpan: {k.data.login.adaToken ? "ya" : "belum"} · Gagal login beruntun: {k.data.login.gagalBeruntun}</p>
            {k.data.login.loginBerikutnya && <p style={{ margin: 0 }}>Login berikutnya: {new Date(k.data.login.loginBerikutnya).toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })} WIB</p>}
            {k.data.login.dihentikan && <p className="galat" role="alert">Login dihentikan setelah 3 kegagalan. Periksa kredensial di .env lalu reset manual.</p>}
          </>
        ) : <p>{k.galat?.pesan ?? "Memuat…"}</p>}
      </section>
      <section className="kartu tumpuk">
        <h2 style={{ margin: 0, fontSize: 20 }}>Log audit terbaru</h2>
        <Link href="/admin/log">Lihat seluruh log audit</Link>
        {audit.data ? audit.data.log.length ? (
          <ol style={{ margin: 0, paddingLeft: 24 }}>
            {audit.data.log.map((l) => <li key={l.id} style={{ marginBottom: 12, overflowWrap: "anywhere" }}>
              <strong>{l.tindakan}</strong> · {l.siapa}<br />
              {l.objek}<br />
              <time dateTime={l.waktu}>{new Date(l.waktu).toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })} WIB</time>
            </li>)}
          </ol>
        ) : <p>Belum ada perubahan tercatat.</p> : <p>{audit.galat?.pesan ?? "Memuat…"}</p>}
      </section>
    </Dasbor>
  );
}
