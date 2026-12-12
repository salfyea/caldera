# Pilot: Desa Sumberwuluh, Kecamatan Candipuro, Kabupaten Lumajang

Demo berbasis **replay historis Semeru 19 November 2025**. Data dusun, kontak, dan stok **sintetis**; tidak ada warga atau pejabat nyata. Kesediaan BPBD Lumajang atau pemerintah desa untuk pilot **belum dikonfirmasi** (perlu ditanyakan sebelum diklaim di README, slide, atau video).

## Mengapa Sumberwuluh
- Satu rangkaian kejadian menguji dua fungsi inti: konfirmasi kabar per dusun (PVMBG menaikkan Semeru ke Level IV pada 19 Nov 2025; warga dari beberapa dusun menuju lokasi pengungsian berbeda) dan gangguan akses distribusi (akses Gladak Perak dilaporkan ditutup sementara, ada pembersihan abu di ruas itu).
- Ada pintu masuk lokal: simulasi banjir dan awan panas guguran BPBD Lumajang di Sungai Leprak, Desa Sumberwuluh (2 Sep 2026).
- Pertanyaan pilot yang jujur dan spesifik: *apakah CALDERA membuat petugas lebih cepat tahu dusun mana yang belum mengonfirmasi, dibanding prosedur yang sudah mereka pakai?* BPBD melaporkan evakuasi Nov 2025 sudah cepat dan tertib, jadi klaim kita bukan "lebih aman" melainkan "lebih cepat tahu siapa yang belum menjawab".

## Pemetaan ke aplikasi
| Kejadian nyata | Di CALDERA |
|---|---|
| Status Semeru naik ke Level IV (19 Nov 2025) | Skenario `data/simulasi/semeru-2025-11-19.json` (teks resmi disalin apa adanya dari siaran pers publik) |
| Dusun-dusun mengungsi ke lokasi berbeda | 12 dusun dengan nama, rumah, dan kontak **fiktif** di `data/sintetis/` (`desa_id` = SUMBERWULUH); koordinat dan jumlah rumah (total 600, sintetis) dari analisis permukiman tim (paket 05F). Nama warga tidak disimpan |
| Gladak Perak ditutup sementara | Ruas contoh `ruas_1` di `data/gis/ruas.geojson` (geometri CONTOH, bukan OSM). Status tutup/buka tetap diisi manusia dengan sumber dan waktu |
| Distribusi bantuan | Opsi titik (S1/S2) dari analisis T-21 dengan rumah sintetis; peta usulan 05D ditampilkan terpisah dan berlabel SIMULASI |

Aturan lomba tetap: tanpa kata "aman" untuk tempat/jalur, warna status bukan hijau/kuning/oranye/merah, teks resmi tidak ditulis ulang. Data "stok" hanya total paket per skenario (PRD memang tidak membuat inventaris).

## Sumber
- Anam (19 Nov 2025). Portal Berita Kab. Lumajang: https://portalberita.lumajangkab.go.id/main/baca/aXKHe5du
- Kementerian ESDM (19 Nov 2025): https://esdm.go.id/id/media-center/arsip-berita/pvmbg-tingkatkan-aktivitas-gunung-api-semeru-ke-level-iv-awas
- Martudji & Mahrizal (19 Nov 2025). Ketik.com: https://ketik.com/index.php/lumajang/daerah/semeru-muntahkan-awan-panas-gladak-perak-lumajang-ditutup
- Satpol PP Kab. Lumajang (19 Nov 2025): https://lumajangkab.go.id/berita-opd/detail/6326
- Syafrani (2 Sep 2026). BPBD Kab. Lumajang: https://bpbd.lumajangkab.go.id/berita-perangkat-daerah/kategori/bpbd/n-205/simulasi-darurat-banjir-dan-apg-semeru-perkuat-kesiapsiagaan-di-sungai-leprak
