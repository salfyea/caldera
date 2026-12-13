/** Rincian satu dusun untuk pop-up petugas. Semua kalimat disusun dari angka yang tercatat. */
export type Baris = { waktu: string; jenis: string; dusun?: string };
export type StatusDusun = "BELUM_DIKIRIM" | "DITERIMA" | "DIUMUMKAN" | "DIAM";
export type Langkah = { nama: string; keadaan: "selesai" | "menunggu" | "perlu"; waktu?: string; ket: string };

export function lamanya(ms: number) {
  const d = Math.max(0, Math.round(ms / 1000));
  if (d < 60) return `${d} detik`;
  if (d < 3600) return `${Math.floor(d / 60)} menit ${d % 60} detik`;
  return `${Math.floor(d / 3600)} jam ${Math.floor((d % 3600) / 60)} menit`;
}

export function rincianDusun(o: { kode: string; status: StatusDusun; lini: Baris[]; bacaWarga: number | string; petugasDikirim: boolean; kini: number }) {
  const punya = (jenis: string) => o.lini.find((l) => l.dusun === o.kode && l.jenis === jenis)?.waktu;
  const dikirim = punya("SMS_TERKIRIM");
  const diterima = punya("DITERIMA");
  const diumumkan = punya("DIUMUMKAN");
  const cadangan = punya("ESKALASI_CADANGAN");
  const diam = punya("ESKALASI_BPBD_DIAM");
  const petugas = punya("PETUGAS_DIKIRIM");
  const jawab = diterima ?? diumumkan;
  const selang = (sampai?: string) => (dikirim && sampai ? lamanya(Date.parse(sampai) - Date.parse(dikirim)) : null);
  const tunggu = dikirim && !jawab && o.kini ? Math.max(0, o.kini - Date.parse(dikirim)) : null;
  const adaBaca = o.bacaWarga !== 0;

  const langkah: Langkah[] = [
    { nama: "Kabar dikirim", keadaan: dikirim ? "selesai" : "menunggu", waktu: dikirim, ket: dikirim ? "Teks resmi dikirim utuh" : "Belum dikirim" },
    { nama: "Kepala dusun menerima", keadaan: jawab ? "selesai" : diam ? "perlu" : "menunggu", waktu: diterima, ket: selang(jawab) ? `${selang(jawab)} setelah dikirim` : "Belum ada jawaban" },
    { nama: "Diumumkan ke warga", keadaan: diumumkan ? "selesai" : "menunggu", waktu: diumumkan, ket: selang(diumumkan) ? `${selang(diumumkan)} setelah dikirim` : "Belum ada tanda" },
    { nama: "Dibaca warga", keadaan: adaBaca ? "selesai" : "menunggu", ket: adaBaca ? `${o.bacaWarga} HP menandai sudah baca` : "Belum ada HP yang menandai" },
  ];
  if (cadangan) langkah.push({ nama: "Dialihkan ke cadangan", keadaan: "perlu", waktu: cadangan, ket: "Kepala dusun belum menjawab" });
  if (diam) langkah.push({ nama: "Dusun diam", keadaan: jawab ? "selesai" : "perlu", waktu: diam, ket: "Masuk daftar perlu didatangi" });
  if (petugas || o.petugasDikirim) langkah.push({ nama: "Petugas dikirim", keadaan: "selesai", waktu: petugas, ket: "Dicatat oleh BPBD" });

  const ringkas =
    o.status === "DIUMUMKAN" ? `Sudah diumumkan ke warga${selang(diumumkan) ? ` ${selang(diumumkan)} setelah kabar dikirim` : ""}.`
    : o.status === "DITERIMA" ? `Kabar sudah diterima${selang(jawab) ? ` dalam ${selang(jawab)}` : ""}, tetapi belum ada tanda diumumkan.`
    : o.status === "DIAM" ? `Belum ada jawaban${tunggu !== null ? ` selama ${lamanya(tunggu)}` : ""}. ${o.petugasDikirim ? "Petugas sudah dikirim." : "Telepon atau datangi dusun ini."}`
    : dikirim ? `Menunggu jawaban${tunggu !== null ? ` sejak ${lamanya(tunggu)} lalu` : ""}.` : "Kabar belum dikirim ke dusun ini.";

  return { langkah, ringkas, selesai: langkah.filter((l) => l.keadaan === "selesai").length, jawabMs: dikirim && jawab ? Date.parse(jawab) - Date.parse(dikirim) : null, tungguMs: tunggu };
}
