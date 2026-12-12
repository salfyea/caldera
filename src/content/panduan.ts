// Isi panduan 3 langkah. Ridho mengganti teks dan gambar (T-19). Gambar di public/panduan/.
export type Kartu = { judul: string; teks: string; gambar?: string; ikon: string };

export const PANDUAN: Record<"kades" | "warga", Kartu[]> = {
  kades: [
    { ikon: "✉", judul: "1. Terima kabar", teks: "Kabar resmi masuk lewat SMS. Buka tautan di dalamnya." },
    { ikon: "✓", judul: "2. Tekan tombol atau balas SMS", teks: "Tekan “Saya sudah terima”, atau balas SMS: YA lalu kode. Setelah diumumkan, tekan “Sudah saya umumkan” atau balas SUDAH." },
    { ikon: "↗", judul: "3. Bagikan ke grup", teks: "Tekan “Bagikan ke grup WhatsApp” supaya warga membaca kabar resmi." },
  ],
  warga: [
    { ikon: "↗", judul: "1. Buka tautan", teks: "Buka tautan yang dibagikan di grup dusun." },
    { ikon: "✓", judul: "2. Baca lalu tekan", teks: "Baca teks resmi sampai habis, lalu tekan “Saya sudah baca”." },
    { ikon: "⌖", judul: "3. Lihat titik", teks: "Lihat titik kumpul yang ditetapkan BPBD dan titik ambil bantuan yang sudah dikonfirmasi." },
  ],
};

export const KARTU_LAYAR_UTAMA: Kartu = {
  ikon: "▣",
  judul: "Tambahkan ke layar utama",
  teks: "Android Chrome: tekan ⋮ lalu “Tambahkan ke layar utama”. iPhone Safari: tekan tombol Bagikan lalu “Tambah ke Layar Utama”.",
};
