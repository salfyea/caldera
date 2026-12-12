/**
 * Isi menu Siaga. Disarikan dari Buku Saku "Tanggap Tangkas Tangguh Menghadapi Bencana"
 * (Pusat Data, Informasi dan Humas BNPB, 2017), hlm. 17 dan 35-37. Bukan teks resmi PVMBG.
 */
export const SUMBER_BNPB = {
  judul: "Buku Saku BNPB “Tanggap Tangkas Tangguh Menghadapi Bencana” (2017)",
  url: "https://luk.tsipil.ugm.ac.id/artikel/2017BNPB-BukuSakuTanggapTangkasTangguhBencana.pdf",
};

export const BARANG: { id: string; nama: string; ket: string; tim?: boolean }[] = [
  { id: "air", nama: "Air minum", ket: "Cukup untuk 3 sampai 10 hari" },
  { id: "makan", nama: "Makanan", ket: "Cukup untuk 3 sampai 10 hari" },
  { id: "p3k", nama: "Obat P3K", ket: "Perban, antiseptik, plester" },
  { id: "obat", nama: "Obat pribadi", ket: "Obat rutin anggota keluarga" },
  { id: "senter", nama: "Lampu senter", ket: "Sekalian baterai cadangan" },
  { id: "radio", nama: "Radio", ket: "Sekalian baterai cadangan" },
  { id: "dokumen", nama: "Uang dan dokumen penting", ket: "Akta lahir, sertifikat tanah atau rumah, ijazah, asuransi, surat kepemilikan" },
  { id: "pakaian", nama: "Pakaian, jaket, sepatu", ket: "Yang menutup badan" },
  { id: "alat", nama: "Peralatan", ket: "Peluit, sarung tangan, selotip, pisau serbaguna, masker, pelindung kepala" },
  { id: "bersih", nama: "Pembersih", ket: "Tisu basah, hand sanitizer, perlengkapan mandi" },
  { id: "ktp", nama: "KTP dan Kartu Keluarga", ket: "Masukkan kantong kedap air bersama dokumen lain", tim: true },
  { id: "daya", nama: "Pengisi daya HP", ket: "Power bank yang sudah terisi", tim: true },
];

export const TAHAP = [
  {
    id: "sebelum", nama: "Sebelum", isi: [
      "Ikuti arahan PVMBG dan perkembangan aktivitas gunung.",
      "Siapkan masker dan kacamata pelindung untuk debu vulkanik.",
      "Kenali jalur evakuasi dan tempat pengungsian yang disiapkan petugas.",
      "Siapkan rencana evakuasi cadangan bila dampak letusan meluas.",
      "Siapkan makanan siap saji, senter dan baterai, uang tunai, dan obat khusus.",
    ],
  },
  {
    id: "saat", nama: "Saat erupsi", isi: [
      "Jangan berada di lokasi yang direkomendasikan untuk dikosongkan.",
      "Jangan berada di lembah atau daerah aliran sungai.",
      "Hindari tempat terbuka. Lindungi diri dari abu.",
      "Pakai kacamata pelindung. Jangan pakai lensa kontak.",
      "Tutup mulut dan hidung dengan masker atau kain basah.",
      "Pakai baju lengan panjang, celana panjang, dan topi.",
    ],
  },
  {
    id: "sesudah", nama: "Sesudah", isi: [
      "Kurangi terpapar abu vulkanik.",
      "Hindari mengendarai mobil saat hujan abu karena bisa merusak mesin.",
      "Bersihkan atap dari abu karena beratnya bisa merobohkan atap.",
      "Waspadai aliran sungai yang bisa dilanda lahar pada musim hujan.",
    ],
  },
];

export const KUIS: { tanya: string; pilihan: string[]; benar: number; jelas: string }[] = [
  { tanya: "Hujan abu turun. Boleh pakai lensa kontak?", pilihan: ["Boleh", "Jangan"], benar: 1, jelas: "Abu bisa mengiritasi mata. Pakai kacamata pelindung." },
  { tanya: "Saat erupsi, di mana sebaiknya tidak berada?", pilihan: ["Lembah dan aliran sungai", "Tempat pengungsian resmi"], benar: 0, jelas: "Lembah dan sungai bisa menjadi jalur aliran." },
  { tanya: "Abu menumpuk di atap. Apa yang dilakukan sesudah erupsi?", pilihan: ["Biarkan saja", "Bersihkan"], benar: 1, jelas: "Beratnya bisa merobohkan atap." },
  { tanya: "Erupsi sudah reda, lalu hujan deras. Sungai sudah boleh didekati?", pilihan: ["Tetap waspada lahar", "Sudah boleh"], benar: 0, jelas: "Lahar bisa datang pada musim hujan." },
  { tanya: "Mana yang masuk tas siaga?", pilihan: ["Peluit", "Televisi"], benar: 0, jelas: "Peluit membantu orang menemukanmu." },
];

export const KEJADIAN = [
  {
    id: "2021", kapan: "1 sampai 4 Desember 2021", judul: "Peringatan keluar, tapi tidak semua menerima",
    ringkas: "PVMBG menyatakan peringatan sudah dikeluarkan sebelum awan panas 4 Desember. Sebagian warga mengaku tidak menerimanya.",
    pelajaran: "Terkirim belum tentu sampai. Itu sebabnya CALDERA meminta tanda terima tiap dusun.",
    sumber: [
      { nama: "Tempo", url: "https://en.tempo.co/amp/1536292/mount-semeru-eruption-warning-issued-on-dec-1-pvmbg-claims" },
      { nama: "Bisnis", url: "https://kabar24.bisnis.com/read/20211207/15/1474722/warga-sebut-tak-ada-peringatan-dini-erupsi-semeru-pada-1-desember-2021" },
    ],
  },
  {
    id: "2025", kapan: "19 November 2025", judul: "Aktivitas naik ke Level IV (Awas)",
    ringkas: "PVMBG menaikkan aktivitas Gunung Semeru dari Level III (Siaga) ke Level IV (Awas) dan mengeluarkan rekomendasi, antara lain untuk sektor tenggara sepanjang Besuk Kobokan.",
    pelajaran: "Kejadian ini yang diputar ulang di demo CALDERA. Baca rekomendasi lengkapnya di sumber resmi.",
    sumber: [{ nama: "Siaran pers Kementerian ESDM", url: "https://esdm.go.id/id/media-center/arsip-berita/pvmbg-tingkatkan-aktivitas-gunung-api-semeru-ke-level-iv-awas" }],
  },
];
