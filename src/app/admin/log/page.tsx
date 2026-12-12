"use client";

import { useCallback, useEffect, useState } from "react";
import { Dasbor } from "@/components/Dasbor";

type Baris = { id: string; siapa: string; tindakan: string; objek: string; waktu: string };

export default function Page() {
  const [log, setLog] = useState<Baris[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [galat, setGalat] = useState("");
  const [memuat, setMemuat] = useState(false);
  const muat = useCallback(async (lanjut?: string) => {
    setMemuat(true);
    try {
      const r = await fetch(`/api/admin/audit?ambil=50${lanjut ? `&cursor=${encodeURIComponent(lanjut)}` : ""}`, { credentials: "same-origin" });
      const data = await r.json();
      if (!r.ok) throw new Error(data?.error?.pesan ?? "Gagal memuat log");
      setLog((lama) => lanjut ? [...lama, ...data.log] : data.log);
      setCursor(data.cursorBerikutnya);
      setGalat("");
    } catch (e) {
      setGalat(e instanceof Error ? e.message : "Tidak ada sambungan");
    } finally {
      setMemuat(false);
    }
  }, []);
  useEffect(() => { void muat(); }, [muat]);

  return <Dasbor judul="Log audit">
    <section className="kartu tumpuk">
      <p style={{ margin: 0 }}>Perubahan data diurutkan dari yang terbaru. Log tidak menampilkan token atau nomor HP lengkap.</p>
      {galat && <p className="galat" role="alert">{galat}</p>}
      <ol style={{ margin: 0, paddingLeft: 24 }}>
        {log.map((x) => <li key={x.id} style={{ marginBottom: 14, overflowWrap: "anywhere" }}>
          <strong>{x.tindakan}</strong> · {x.siapa}<br />
          {x.objek}<br />
          <time dateTime={x.waktu}>{new Date(x.waktu).toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })} WIB</time>
        </li>)}
      </ol>
      {!memuat && log.length === 0 && !galat && <p>Belum ada perubahan tercatat.</p>}
      {cursor && <button type="button" disabled={memuat} onClick={() => void muat(cursor)} style={{ minHeight: 56 }}>{memuat ? "Memuat…" : "Muat log berikutnya"}</button>}
    </section>
  </Dasbor>;
}
