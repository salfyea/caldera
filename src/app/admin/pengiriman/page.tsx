"use client";
import { Dasbor } from "@/components/Dasbor";
import { useData } from "@/lib/useData";
type Item = { id: string; kanal: string; status: string; percobaan: number; kodeGalat: string | null; dikirimPada: string | null; whatsappManual: string | null; notifikasi?: { judul: string; tahap: string } };
export default function Page() {
  const { data, galat } = useData<{ daftar: Item[] }>("/api/admin/pengiriman", 10);
  const daftar = data?.daftar || [];
  return <Dasbor judul="Pengiriman notifikasi"><section className="kartu tumpuk"><h2 style={{ margin: 0 }}>Status tiap kanal</h2><p>SIMULATED berarti hanya uji lokal. WAITING berarti perangkat belum berlangganan atau konfigurasi layanan belum tersedia. Tautan WhatsApp membuka pesan siap kirim; tekan Kirim di WhatsApp untuk mengirimnya.</p>{galat && <p role="alert">{galat.pesan}</p>}<div style={{ overflowX: "auto" }}><table><thead><tr><th>Pesan</th><th>Kanal</th><th>Status</th><th>Percobaan</th><th>Galat</th><th>Manual</th></tr></thead><tbody>{daftar.map((p) => <tr key={p.id}><td>{p.notifikasi?.judul || p.id}</td><td>{p.kanal}</td><td>{p.status}</td><td>{p.percobaan}</td><td>{p.kodeGalat || "—"}</td><td>{p.whatsappManual && <a href={p.whatsappManual} target="_blank" rel="noopener noreferrer">Buka WhatsApp</a>}</td></tr>)}</tbody></table></div>{!daftar.length && <p>Belum ada pengiriman.</p>}</section></Dasbor>;
}
