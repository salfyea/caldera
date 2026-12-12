"use client";

import { Dasbor } from "@/components/Dasbor";
import { jamWib } from "@/lib/waktu";
import { useData } from "@/lib/useData";

type Baris = {
  id: string;
  kanal: string;
  status: string;
  percobaan: number;
  kodeGalat: string | null;
  dikirimPada: string | null;
  whatsappManual: string | null;
  notifikasi?: { judul: string; tahap: string };
};

const LABEL: Record<string, string> = {
  PENDING: "Menunggu proses",
  SENDING: "Sedang dikirim",
  SENT: "Diterima gateway",
  SIMULATED: "Simulasi",
  WAITING: "Menunggu layanan",
  FAILED: "Gagal",
};

export default function Page() {
  const { data, galat } = useData<{ daftar: Baris[] }>("/api/admin/pengiriman", 10);
  const daftar = data?.daftar ?? [];

  return (
    <Dasbor judul="Pengiriman notifikasi">
      <section className="kartu tumpuk" aria-labelledby="judul-pengiriman">
        <h2 id="judul-pengiriman" style={{ margin: 0, fontSize: 20 }}>Status tiap kanal</h2>
        <p className="kecil" style={{ margin: 0 }}>
          “Simulasi” berarti tidak ada pesan keluar. “Menunggu layanan” berarti perangkat belum berlangganan atau gateway belum diatur.
        </p>
        {galat && <p className="galat" role="alert">{galat.pesan}</p>}
        {!data && !galat && <p role="status">Memuat pengiriman…</p>}
        {data && daftar.length === 0 && <p>Belum ada pengiriman.</p>}
        {daftar.length > 0 && (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", minWidth: 700, borderCollapse: "collapse" }}>
              <thead>
                <tr>
                  <th align="left">Kabar</th>
                  <th align="left">Kanal</th>
                  <th align="left">Status</th>
                  <th align="left">Waktu</th>
                  <th align="left">Tindakan</th>
                </tr>
              </thead>
              <tbody>
                {daftar.map((p) => (
                  <tr key={p.id} style={{ borderTop: "1px solid var(--c-garis)", verticalAlign: "top" }}>
                    <td style={{ padding: "12px 8px 12px 0", overflowWrap: "anywhere" }}>
                      <strong>{p.notifikasi?.judul ?? "Kabar"}</strong>
                      <div className="kecil">{p.notifikasi?.tahap === "CADANGAN" ? "Kontak cadangan" : "Pengiriman awal"}</div>
                    </td>
                    <td style={{ padding: "12px 8px" }}>{p.kanal}</td>
                    <td style={{ padding: "12px 8px" }}>
                      <span className="badge">{LABEL[p.status] ?? p.status}</span>
                      {p.kodeGalat && <div className="kecil">{p.kodeGalat}</div>}
                    </td>
                    <td style={{ padding: "12px 8px" }}>{p.dikirimPada ? jamWib(p.dikirimPada) : "—"}</td>
                    <td style={{ padding: "12px 0 12px 8px" }}>
                      {p.whatsappManual && p.kanal === "SMS" ? (
                        <a className="chip" href={p.whatsappManual} target="_blank" rel="noopener noreferrer">Buka WhatsApp</a>
                      ) : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="kecil" style={{ margin: 0 }}>Tautan WhatsApp hanya mengisi pesan. Petugas tetap harus menekan Kirim di WhatsApp.</p>
      </section>
    </Dasbor>
  );
}
