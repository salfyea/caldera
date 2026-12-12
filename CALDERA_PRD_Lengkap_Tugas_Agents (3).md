# CALDERA: PRD Lengkap, Pembagian Tugas, dan AGENTS.md

**Confirmed Alerts, Learning, Dusun-level Evacuation, Relay, and Access**
Tim MAGMA API Hack 2026 · Versi 1.1 (ditambah Bagian V: status dan serah terima, Sabtu 12 Des malam) · Disusun Sabtu, 12 Desember 2026 sekitar pukul 12.30 WIB

> Satu dokumen untuk semua anggota tim dan untuk coding agent. Isinya: PRD lengkap (Bagian A), panduan agen yang bisa disalin jadi `AGENTS.md` (Bagian B), rincian tugas per orang dengan prompt agen per tugas (Bagian C, D, E), referensi repo open source yang sudah dicek lisensinya (Bagian F), dan isi dokumentasi repo yang wajib ada (Bagian G).
>
> **Sumber utama:** tab "PRD Final CALDERA" dan "CALDERA (Konsep Final)" di dokumen riset tim. Kalau ada beda, tab PRD Final yang menang. Semua nama orang, nomor, dan dusun di contoh adalah **fiktif**.
>
> **Catatan waktu:** dokumen ini selesai sekitar Sabtu 12.30 WIB. Blok Sabtu 08.00-12.00 di jadwal seharusnya sudah berjalan. Kalau T-01 dan T-02 belum selesai, kerjakan itu dulu: semua orang bergantung padanya. Gerbang A tetap Sabtu 15.00, kecuali Gian menggesernya.

## Daftar isi

| Bagian | Isi | Untuk siapa |
|---|---|---|
| A | PRD lengkap: ringkasan, tujuan, persona, peran, kanal, alur, 44+ fitur dengan kriteria penerimaan, aturan produk, data dan API, NFR, metrik, gerbang, 44 tugas, beban, jadwal, checklist lomba, risiko, asumsi, pertanyaan panitia | Semua |
| B | AGENTS.md: stack, struktur repo, `.env`, kontrak API dengan contoh JSON, skema data, SMS gateway, aturan keras agen, konvensi, definisi selesai, template prompt | Semua + coding agent |
| C | Tugas backend, SMS, keamanan, deploy | Acan, Alifian |
| D | Tugas front-end: layar kepala dusun, warga, pasca | Salwa (+ Ridho untuk panduan) |
| E | Tugas GIS, dasbor BPBD, uji, kepatuhan, README, video | Gian, Ridho, Alifian (T-18) |
| F | Referensi repo open source (URL + lisensi dicek) dan pola dari Panenin | Semua |
| G | Isi dokumentasi repo yang wajib ada (README, runbook, arsitektur, OpenAPI, keamanan, data, SMS, uji, kepatuhan, komponen, AI, keputusan) | Semua |
| P | **Concept brief (tambahan):** ringkasan eksekutif, peta semua peran + matriks akses, kanal SMS/wa.me/web/Web Push, journey tiap peran, arsitektur monolit + pengalaman "aplikasi" (PWA, HP gateway), lingkungan lokal/staging/produksi, versi rilis, opsi Vercel vs VPS, pitch | Semua, juri, mentor |
| Q | **Skrip video demo + paket pengumpulan (tambahan):** aturan video dari PDF, skrip 3:30 dengan narasi siap baca, versi 60 detik, persiapan rekaman dan urutan klik, larangan tampil, 13 deliverable dengan pemilik dan bukti, kerangka presentasi finalis | Ridho, Salwa, Gian, semua |
| R | **Setup repo GitHub oleh Salwa (tambahan, T-00):** pembagian Salwa vs Acan, checklist buat repo, undang tim, lindungi `main`, cegah .env ter-commit, templat PR, akses panitia | Salwa, Acan |
| S | **Penyelarasan fase pasca dengan STOK SEBERANG (tab Gian):** tabel istilah yang beda, usulan penyelarasan (gudang pusat/titik cadangan, per warga vs per rumah, skenario terburuk, status distribusi), sumber Lewotobi | Gian, semua |
| U | **Revisi 12 Des:** Salwa pegang setup awal (T-00, T-01, T-02) dan langsung front-end; Acan lanjut setelah kerangka di-push; jadwal Sabtu sore-malam baru; beban jam baru; aturan dokumentasi API dicek ulang terhadap Peraturan dan NDA | Semua |
| T | **Gambaran UI/UX (tambahan):** tautan prototipe yang bisa diklik (14 layar), peta layar ke rute dan fitur, design tokens (warna, huruf, jarak), daftar komponen bersama | Salwa, Alifian, Gian, Ridho |
| V | **Status pengerjaan dan serah terima ke Acan (12 Des malam):** apa yang sudah di `main`, status tiap tugas T-00..T-44, perubahan keputusan teknis, cara menjalankan, daftar kerja Acan/Alifian/Gian/Ridho, hal yang perlu diwaspadai | Semua, terutama Acan |

## Cara memakai dokumen ini

> **Revisi 12 Des malam (keputusan Salf).**
> - **Naskah Toa (SAAT-07, T-12) dihapus.** Kepala dusun membacakan teks resmi langsung dari kotak "Teks resmi PVMBG" di halamannya. Sebutan Naskah Toa yang masih ada di bagian lama tidak berlaku.
> - **Luring:** service worker (`caldera-v5`) menyimpan halaman dan aset `/k` serta `/w` sejak kunjungan pertama. Data `/api/*` tidak lagi disimpan di service worker (aturan stale-while-revalidate lama tidak berlaku); cadangan data ada di `localStorage` halaman, tampil dengan jam simpannya.

1. **Semua orang:** baca A0-A8 (sekitar 15 menit), lalu bagian tugasmu sendiri (C, D, atau E).
2. **Acan:** salin Bagian B ke `AGENTS.md` di akar repo saat T-01, buat `CLAUDE.md` berisi `Baca AGENTS.md`.
3. **Pakai coding agent:** gabungkan template B11 dengan prompt tugas di Bagian C/D/E. Jangan pernah menempelkan token, App ID, Secret Key, atau isi `.env` ke agen. **Revisi 12 Des:** dokumentasi API MAGMA yang dipublikasikan panitia (tautan Postman publik) **boleh** dibaca agen; respons data asli tetap jangan ditempel ke repo atau prompt (lihat B8 dan Bagian U).
4. **Lapor** di grup di akhir tiap blok waktu: selesai apa, macet di mana. Gian memutuskan di setiap gerbang.

## Ringkasan pembagian per orang

| Anggota | Peran | Tugas Wajib | Tugas Sebaiknya | Jam Wajib | Rincian |
|---|---|---|---|---|---|
| Gian | GIS, koordinator | T-03, T-07, T-21, T-23, T-30, T-37 | T-40, pilih T-44 | 18 | Bagian E |
| Salwa | Front-end | T-11, T-12, T-13, T-14, T-15, T-16, T-19, T-24, T-25, T-26 | (bantu T-41) | 19,5 | Bagian D |
| Salwa (tambahan 12 Des) | Pemilik repo GitHub | T-00 (Bagian R) | - | +0,75 | Bagian R |
| Salwa (revisi 12 Des) | Setup awal front-end + backend | T-01, T-02 (dipindah dari Acan) | - | +3 (total ±23,25) | Bagian U |
| Acan (revisi 12 Des) | Menyempurnakan + melanjutkan backend | T-01, T-02 pindah ke Salwa; mulai setelah kerangka di-push | - | −3 (total ±14,5) | Bagian U |
| Acan | Back-end | T-01, T-02, T-04, T-05, T-06, T-09, T-10, T-27, T-36 | T-41, T-42, T-43 | 17,5 | Bagian C |
| Alifian | Full-stack async | T-08, T-17, T-18, T-20, T-22, T-28, T-29, T-38 | T-39 | 19,5 | Bagian C (+ T-18 di E) |
| Ridho | Riset, dokumentasi, video | T-31, T-32, T-33, T-34, T-35 (+ konten T-19) | - | 12,5 | Bagian E |
---

# BAGIAN A. PRD LENGKAP CALDERA

> Sumber: tab "PRD Final CALDERA" (versi 1.0, 12 Des 2026) dan tab "CALDERA (Konsep Final)" di dokumen riset tim. Kalau dokumen ini berbeda dengan tab PRD Final, **tab PRD Final yang menang**; kabari Salwa supaya dokumen ini diperbarui. Semua nama orang, nomor, dan dusun di contoh adalah **fiktif**.

## A0. Info dokumen

| Hal | Isi |
|---|---|
| Produk | **CALDERA** = Confirmed Alerts, Learning, Dusun-level Evacuation, Relay, and Access |
| Tagline usulan | From lesson to last meal, mapped hamlet by hamlet (menunggu voting tim). Catatan 12 Des: karena fase pasca mencakup semua bala bantuan, bukan hanya pangan, alternatif yang lebih tepat: *From first warning to last mile, mapped hamlet by hamlet* |
| Status | Final untuk pembagian tugas, v1.0. Perubahan diumumkan di grup |
| Pemilik dokumen | Salwa. Koordinator dan pemutus di setiap gerbang: **Gian** |
| Tim | Gian (GIS, koordinasi), Salwa (front-end), Acan (back-end), Alifian (full-stack, async), Ridho (riset, dokumentasi, video) |
| Batas kumpul | **Minggu 13 Des 2026, 23.59 WIB** (aturan: sebelum 14 Des). Target kirim Minggu 20.00 WIB |
| Presentasi finalis | 15 Des 2026, daring |
| Catatan hari | 12 Des 2026 = **Sabtu**, 13 Des = **Minggu**. Tab lama yang menulis Jumat/Sabtu salah hari |

**Prioritas (MoSCoW disederhanakan):**
- **Wajib**: harus jalan saat video demo; tanpa ini produk gagal.
- **Sebaiknya**: hanya kalau Gerbang B lulus.
- **Bisa**: hanya kalau semua Wajib dan Sebaiknya selesai.
- **Tidak sekarang**: cukup di slide peta jalan.

**Kriteria penerimaan** memakai pola *Dengan, ketika, maka* (Given, When, Then). Fitur dianggap selesai kalau kriterianya lulus **saat diuji orang lain**, bukan pembuatnya. Estimasi jam adalah tebakan tim.

## A1. Ringkasan dan masalah

**Dalam satu kalimat:** CALDERA adalah aplikasi web (PWA) yang menemani satu dusun dari latihan sebelum erupsi, memastikan peringatan resmi PVMBG sampai dan diumumkan saat erupsi, sampai memastikan bala bantuan (pangan, air bersih, obat dan perlengkapan kesehatan, selimut dan pakaian, terpal dan tenda, masker, perlengkapan kebersihan, dan lainnya) sampai ke warga setelah erupsi.

**Analogi untuk orang awam:** seperti kirim paket dengan tanda terima, tetapi untuk tiga hal: cara memakai aplikasi (pra), kabar resmi (saat), dan paket bantuan (pasca). Di setiap tahap CALDERA mencatat siapa yang sudah menerima dan siapa yang belum.

**Arti tiap huruf:**
- **Confirmed Alerts**: peringatan resmi dikonfirmasi dua kali oleh kepala dusun (sudah diterima, sudah diumumkan).
- **Learning**: latihan cara memakai CALDERA sebelum ada kejadian (uji SMS, latihan bersama).
- **Dusun-level Evacuation**: status tiap dusun terlihat di peta BPBD, dusun yang diam segera didatangi petugas.
- **Relay**: pesan diteruskan berantai server → kepala dusun → grup warga, dan naik ke cadangan kalau diam.
- **Access**: setelah erupsi, membantu memilih titik distribusi bantuan yang masih bisa dijangkau lewat jalan terbuka.

**Masalah saat bencana:** peringatan resmi sudah dikirim, tetapi tidak ada yang tahu apakah sampai dan diumumkan di dusun. Semeru 1 Des 2021: informasi beredar lewat grup WhatsApp, banyak warga mengaku tidak menerima peringatan, lebih dari 40 orang meninggal. Masalahnya bukan WhatsApp tidak sampai, tetapi **tidak ada yang menagih jawaban**.

**Masalah setelah bencana:** desa di luar wilayah pembatasan pun bisa kehilangan akses bantuan dan pasokan (pangan, air bersih, obat, perlengkapan pengungsian) kalau jalan ke pusat pasokan putus (sekitar Lewotobi Laki-laki, Nov 2024). Bantuan dicatat manual sehingga warga tidak tahu kapan dan di mana mengambilnya.

**Masalah sebelum bencana:** alat baru tidak dipakai saat panik kalau belum pernah dicoba. Fase pra khusus melatih **cara memakai CALDERA**, bukan edukasi kebencanaan umum.

**Bentuk produk:** satu aplikasi web Next.js (PWA) untuk HP dan laptop, tampilan berbeda untuk BPBD, desa/posko, kepala dusun, relawan, dan warga. Pesan ke kepala dusun dan relawan lewat **SMS**; warga menerima kabar dari grup WhatsApp dusun lewat tombol **Bagikan (wa.me)**.

**Yang bukan CALDERA:** bukan kanal peringatan resmi, tidak memperkirakan letusan, tidak menjelaskan arti status dengan kata-kata tim, tidak menyebut tempat atau jalur "aman", tidak menutup jalan sendiri.

## A2. Tujuan dan yang tidak dikerjakan

| No | Tujuan | Ukuran saat demo |
|---|---|---|
| G1 | Tidak ada dusun yang diam tanpa diketahui BPBD | 12 dusun sintetis menjawab atau ditandai diam dalam 6 menit |
| G2 | Teks resmi PVMBG sampai utuh | SHA-256 teks di HP sama dengan teks dari API, 100% |
| G3 | Warga tanpa HP tetap terhitung | Isian manual kepala dusun tampil terpisah dari angka warga ber-HP |
| G4 | Bantuan diarahkan ke titik yang masih terjangkau | 3 opsi titik dibandingkan dengan angka warga belum terlayani untuk 2 skenario penutupan |
| G5 | Pengguna terlatih sebelum kejadian | Semua HP kepala dusun di demo lulus SMS uji |
| G6 | Lolos semua aturan lomba | Checklist pengumpulan 20/20 |

**Non-goals:**
- Tidak memperkirakan letusan, tidak memberi skor bahaya, tidak menjelaskan arti status dengan kata-kata tim.
- Tidak menyebut tempat/jalur "aman". Pakai: "titik kumpul yang ditetapkan BPBD" dan "titik ambil yang dikonfirmasi petugas desa".
- Tidak menutup ruas jalan dari tingkat aktivitas gunung. Status jalan selalu diisi manusia dengan sumbernya.
- Tidak memakai layanan proprietary tanpa izin tertulis panitia: Firebase, WhatsApp Business API, Fonnte, Google Maps.
- Tidak membuat aplikasi Android/iOS, toa ESP32, Bluetooth, bunyi kode, LoRa (slide peta jalan saja).
- Tidak menyimpan nomor HP warga. Nomor hanya kepala dusun, cadangan, relawan; semuanya sintetis atau HP anggota tim.

## A3. Persona (fiktif)

| Persona | Gambaran | Kebutuhan | Hambatan | Peran |
|---|---|---|---|---|
| Pak Darmo, 54 | Kepala dusun lereng Semeru, Android murah, biasa mengumumkan lewat toa masjid | Tahu ada kabar resmi, membacanya utuh, cepat mengumumkan | Sinyal putus, huruf kecil, takut salah pencet | R4 |
| Mas Yudi, 31 | Ketua RT, wakil kepala dusun | Tahu kapan harus mengambil alih | Tidak tahu kepala dusun sedang di ladang | R5 |
| Mbak Rina, 29 | Petugas Pusdalops BPBD kabupaten | Melihat dusun diam, mengirim petugas, memilih titik distribusi | Laporan dari banyak grup WhatsApp | R2 |
| Pak Anwar, 45 | Sekretaris desa, mengurus posko | Data dusun benar, tahu kapan bantuan tiba | Nomor HP sering ganti | R3 |
| Bu Siti, 38 | Relawan Destana atau NGO | Menerima kabar, mencatat dropping | Tidak punya daftar rapi | R6 |
| Yoga, 17, dan Mbah Sumi, 71 | Warga; Yoga punya HP, Mbah Sumi tidak | Mendengar kabar resmi, tahu titik ambil bantuan | Pendengaran, sinyal, huruf kecil | R8 |

## A4. Peran dan hak akses

Prinsip: tiap peran hanya melihat yang ia butuhkan; **hak akses diperiksa di server**; tidak ada peran yang bisa mengubah teks resmi PVMBG; semua perubahan data tercatat di log audit.

| Kode | Peran | Masuk lewat | Fase | Bisa | Tidak boleh | Prioritas |
|---|---|---|---|---|---|---|
| R1 | Admin sistem (tim) | Login dasbor | Semua | Membuat akun BPBD, melihat kuota API dan log, menyalakan Mode Simulasi | Mengubah teks resmi | Wajib |
| R2 | Petugas BPBD | Login dasbor | Semua | Peta Diam, batas eskalasi, jadwal latihan, status ruas jalan dengan sumber, banding opsi titik, setujui rencana, geotag dropping | Melihat identitas warga (hanya angka) | Wajib |
| R3 | Admin desa / posko | Login dasbor versi desa | Pra, pasca | Kelola dusun, kontak, jumlah rumah; konfirmasi bantuan tiba dan jadwal ambil | Melihat desa lain | Wajib |
| R4 | Kepala dusun | Tautan undangan bertoken (tanpa sandi) + SMS | Semua | Balas SMS YA/SUDAH, tombol Sudah terima/Sudah diumumkan, Bagikan WA, isian warga tanpa HP, konfirmasi bantuan tiba | Melihat dusun lain secara rinci | Wajib |
| R5 | Kontak cadangan | Sama dengan R4 | Saat | Menjawab atas nama dusun saat eskalasi sampai kepadanya | Menjawab sebelum gilirannya | Wajib |
| R6 | Relawan / NGO | Login dari akun buatan BPBD + SMS | Saat, pasca | Terima SMS dan balas YA, bantu warga tanpa HP, catat dropping (GPS, jumlah paket) | Mencatat nama warga | Wajib |
| R7 | Perantau | Kode langganan | Saat | Kabar kalau dusun asal diam, tombol Sudah saya telepon | Melihat kontak orang lain | Bisa |
| R8 | Warga | Tautan dari grup WA atau poster QR, tanpa akun | Semua | Baca teks resmi, Saya sudah baca, Saya sudah di titik kumpul, lihat titik kumpul BPBD, titik ambil dan jadwal | Mengirim laporan kondisi gunung, melihat data orang lain | Wajib |

## A5. Kanal pesan (keputusan Salf, 12 Des)

- **Ke kepala dusun dan relawan: SMS** lewat HP Android gateway (aplikasi open source *SMS Gateway for Android*, capcom6, Apache-2.0). Balas **"YA kode"** = Sudah terima, **"SUDAH kode"** = Sudah diumumkan.
- **Ke warga:** kepala dusun menekan **Bagikan ke WhatsApp** (tautan `wa.me`, tanpa API, server tidak memanggil WhatsApp) ke grup dusun/RT, plus **Web Push standar** (Sebaiknya) bagi yang memasang PWA.
- **Tidak ada balasan beberapa menit:** eskalasi ke cadangan, lalu BPBD menelepon atau mendatangi dusun.
- **Warga tanpa HP:** kepala dusun membacakan **teks resmi** lewat toa masjid, lalu mengisi jumlah rumah yang sudah diberi tahu langsung.

| Kanal | Untuk siapa | Biaya | Aturan open source | Status |
|---|---|---|---|---|
| SMS gateway HP Android | Kepala dusun, cadangan, relawan | Pulsa | Open source | **Wajib, jalur utama** |
| Tautan wa.me | Kepala dusun → grup warga; BPBD → grup kepala dusun | Gratis | Server tidak memanggil WA; tetap ditanyakan ke panitia | Wajib |
| Halaman konfirmasi bertoken (Kabar Warga) | Warga | Gratis | Aplikasi kita | Wajib |
| Teks resmi dibacakan lewat toa | Warga tanpa HP | Gratis | Aplikasi kita | Wajib |
| Web Push (pustaka `web-push`, VAPID) | Yang memasang PWA | Gratis | Standar terbuka, tanpa Firebase SDK | Sebaiknya |
| Toa ESP32, bunyi kode, Bluetooth, LoRa | Warga sekitar masjid | Alat | Open source | Tidak sekarang |
| WhatsApp Business API / Fonnte | Semua | Berbayar | Proprietary, butuh izin tertulis panitia | Tidak dipakai (Bisa hanya dengan izin) |

## A6. Alur pengguna utama (cerita demo = urutan uji T-30)

**Pra-bencana (Learning)**
1. Admin desa mengimpor 12 dusun sintetis dan kontak kepala dusun (PRA-01).
2. Pak Darmo membuka tautan undangan, melihat panduan tiga langkah, memasang aplikasi ke layar utama (PRA-02, PRA-03).
3. Admin mengirim SMS uji; Pak Darmo membalas YA → lulus. Satu dusun tidak membalas → belum lulus (PRA-04).

**Saat bencana**
1. Admin memutar Mode Simulasi data historis Semeru bertanggal asli. Server membentuk satu kejadian berisi teks resmi utuh (SAAT-03, SAAT-05).
2. SMS masuk ke HP Pak Darmo dan relawan. Pak Darmo membalas YA → dusunnya biru muda di Peta Diam (SAAT-06, SAAT-11).
3. Pak Darmo membacakan teks resmi, menekan Bagikan ke WhatsApp, lalu membalas SUDAH → biru tua (SAAT-07, SAAT-08).
4. Yoga membuka tautan dari grup, menekan Saya sudah baca → angka perkiraan naik. Pak Darmo mengisi 6 rumah lansia yang diberi tahu langsung (SAAT-09, SAAT-10).
5. Dusun tetangga diam: menit ke-3 SMS naik ke cadangan; menit ke-6 dusun ungu, BPBD menekan Petugas dikirim (SAAT-12).

**Pasca-bencana (Access)**
1. Mbak Rina menandai satu ruas tutup dengan sumber dan waktu (PASCA-01).
2. Dasbor membandingkan 3 opsi titik distribusi untuk skenario itu; Mbak Rina memilih satu (PASCA-02, PASCA-03).
3. Bu Siti mencatat dropping dengan GPS HP dan jumlah paket (PASCA-04).
4. Pak Darmo menekan Bantuan tiba, mengisi jadwal ambil, membagikan ke grup. Yoga melihat titik ambil dan jadwal di Kabar Warga (PASCA-05, PASCA-06).

**Tahap eskalasi bawaan** (batas diatur BPBD; angka untuk demo):

| Tahap | Mulai menit | Siapa | Jalur | Selesai kalau |
|---|---|---|---|---|
| 1 | 0 | Kepala dusun | SMS (+ Web Push kalau ada) | Sudah diumumkan |
| 2 | 3 | Kontak cadangan | SMS (+ Web Push) | Cadangan atau kepala dusun menjawab |
| 3 | 6 | Petugas BPBD | Tanda di dasbor; petugas menelepon atau mendatangi | Petugas menekan Petugas dikirim |

## A7. Kebutuhan fungsional lengkap

Fitur Sebaiknya, Bisa, dan Tidak sekarang **tidak boleh dikerjakan** sebelum semua Wajib di blok waktunya selesai.

### A7.1 Sistem dan keamanan

| ID | Fitur | Prioritas | Kriteria penerimaan | Tugas |
|---|---|---|---|---|
| SYS-01 | Login dasbor dan hak akses per peran | Wajib | Dengan akun R1/R2/R3/R6, ketika login, maka sandi dicek terhadap hash bcrypt atau Argon2, sesi 8 jam, percobaan dibatasi 5/menit. Setiap endpoint memeriksa peran di server. Tidak ada halaman admin atau unggah yang bisa dibuka tanpa login | T-17 |
| SYS-02 | Log audit | Wajib | Dengan perubahan data apa pun (ruas, dropping, kontak, simulasi), maka tercatat siapa, apa, kapan. Log tidak memuat token, nomor HP lengkap, atau sandi | T-27 |
| SYS-03 | Daring dengan HTTPS | Wajib | Dengan aplikasi di VPS, ketika dibuka dari HP lain, maka gembok HTTPS valid; worker polling hidup lagi otomatis setelah server dinyalakan ulang | T-29 |
| SYS-04 | Validasi masukan dan batas laju | Wajib | Dengan masukan apa pun, server memvalidasi tipe, panjang, rentang dengan skema; endpoint publik (warga, webhook SMS) dibatasi per IP; webhook SMS hanya diterima dengan rahasia bersama | T-28 |

### A7.2 Pra-bencana (Learning)

| ID | Fitur | Peran | Prioritas | Kriteria penerimaan | Tugas |
|---|---|---|---|---|---|
| PRA-01 | Impor dusun, jumlah rumah, kontak dari CSV sintetis | R3 | Wajib | Dengan CSV 12 dusun, ketika diimpor, dusun tampil di dasbor dan peta dengan jumlah rumah; baris tidak valid ditolak dengan nomor barisnya | T-03 |
| PRA-02 | Tautan undangan bertoken kepala dusun dan cadangan | R4, R5 | Wajib | Ketika admin membuat undangan, tautan berlaku 7 hari dan hanya membuka halaman dusun itu tanpa sandi; token dusun lain atau kedaluwarsa ditolak | T-11 |
| PRA-03 | Panduan cara pakai 3 langkah per peran | R4, R8 | Wajib | Saat halaman dibuka pertama kali, panduan bergambar tampil (terima pesan, tekan tombol atau balas SMS, bagikan ke grup) dan bisa dibuka lagi dari menu | T-19 |
| PRA-04 | SMS uji dan penanda HP belum lulus | R3, R4 | Wajib | Ketika admin menekan Kirim SMS uji, SMS berawalan UJI terkirim; balasan YA dalam 5 menit = lulus, yang diam = belum lulus di dasbor desa | T-20 |
| PRA-05 | Latihan bersama berlabel UJI + rapor per dusun | R2 | Sebaiknya | Semua pesan berawalan UJI; rapor menampilkan waktu tiap dusun dan perbandingan dengan latihan sebelumnya | T-41 |
| PRA-06 | Poster QR dusun | R2, R3 | Bisa | PDF per dusun berisi QR Kabar Warga dan cara pakai | T-44 |
| PRA-07 | Kartu resmi level PVMBG dan buku saku BNPB, disalin apa adanya | R8 | Bisa, setelah izin panitia | Teks sama persis dengan sumber, sumber tertulis | T-44 |
| PRA-08 | Kuis dan rekaman suara lansia | R8 | Tidak sekarang | Slide peta jalan | - |

### A7.3 Saat bencana

| ID | Fitur | Peran | Prioritas | Kriteria penerimaan | Tugas |
|---|---|---|---|---|---|
| SAAT-01 | Klien API MAGMA | Sistem | Wajib | Token tersimpan terenkripsi di DB; server restart 2x dalam 10 menit tidak memicu login baru. Saat 401/403 login sekali, hormati Retry-After, berhenti setelah 3 gagal sambil memberi tahu admin. Token tidak ada di log, repo, atau peramban | T-04 |
| SAAT-02 | Penjadwal polling, cache, rem kuota | Sistem | Wajib | Dengan jadwal A9.1, server jalan 24 jam: panggilan bertoken < 3.000, tidak pernah > 50/menit, di atas 80% kuota panggilan tidak penting berhenti. Panel admin menampilkan jumlah panggilan hari ini | T-05 |
| SAAT-03 | Pembentuk kejadian | Sistem | Wajib | Dengan perubahan status-date atau entri baru di ven/latest atau feed CAP, terbentuk **tepat satu** kejadian dalam 2 menit berisi teks resmi utuh dan SHA-256; data yang sama tidak membentuk kejadian ganda | T-06 |
| SAAT-04 | Atribusi dan penanda data lama | Semua | Wajib | Setiap layar dan pesan berisi data MAGMA menampilkan "Sumber: MAGMA Indonesia, PVMBG", waktu terbit/pembaruan dengan zona waktu, dan "CALDERA bukan kanal peringatan resmi PVMBG". Cache lewat batas segar bertulisan "data terakhir pukul ..." | T-16 |
| SAAT-05 | Mode Simulasi | R1, R2 | Wajib | Saat simulasi, setiap layar dan pesan diawali "SIMULASI, BUKAN STATUS RESMI", tanggal asli data historis tampil, simulasi tidak memanggil API MAGMA | T-07 |
| SAAT-06 | SMS ke kepala dusun dan relawan, balasan YA/SUDAH | R4, R5, R6 | Wajib | Dengan kejadian baru, SMS berisi teks resmi utuh, atribusi, kode kejadian, tautan bertoken sampai dalam 60 detik. "YA kode" dari nomor terdaftar = Sudah terima; "SUDAH kode" = Sudah diumumkan; dari nomor lain diabaikan dan dicatat | T-08, T-09 |
| SAAT-06B | Web Push dua tombol | R4, R5 | Sebaiknya | Notifikasi muncul di Android Chrome dan iPhone yang memasang PWA; tombol memanggil server dengan kode sekali pakai | T-39 |
| SAAT-07 | ~~Naskah Toa~~ (dihapus 12 Des) | - | - | - | - |
| SAAT-08 | Bagikan ke WhatsApp (wa.me) | R4, R2 | Wajib | WhatsApp terbuka dengan teks resmi utuh, atribusi, dan tautan Kabar Warga bertoken dusun; server tidak memanggil layanan WhatsApp | T-13 |
| SAAT-09 | Kabar Warga | R8 | Wajib | Warga menekan Saya sudah baca → angka perkiraan dusun naik di dasbor dalam 10 detik. Satu perangkat dihitung sekali per kejadian, angka tidak melebihi jumlah rumah, di bawah 3 tampil "kurang dari 3", kabar terakhir tetap terbuka dalam mode pesawat | T-15 |
| SAAT-10 | Isian manual warga tanpa HP | R4 | Wajib | Jumlah rumah yang diberi tahu langsung tersimpan dengan waktunya; ditolak kalau bukan angka atau melebihi jumlah rumah | T-14 |
| SAAT-10B | Foto suasana opsional (tanpa wajah) | R4 | Sebaiknya | Hanya JPG/PNG, maks 2 MB, metadata lokasi dibuang, pedoman tanpa wajah tampil | T-42 |
| SAAT-11 | Peta Diam | R2 | Wajib | Tiap dusun berwarna tanda terima: **biru tua dua centang** = diumumkan, **biru muda satu centang** = diterima, **ungu tanda seru** = diam lewat batas, **abu-abu** = belum dikirim; legenda "warna ini status tanda terima, bukan status gunung" selalu tampil; warna berubah ≤ 10 detik setelah balasan | T-18 |
| SAAT-11B | Layer KRB resmi (WMS) lewat server | R2 | Sebaiknya | Layer bisa dinyalakan/dimatikan dengan atribusi; kalau nama layer belum ada, tampilkan label KRB dari my-location per dusun | T-40 |
| SAAT-12 | Eskalasi | Sistem | Wajib | Kepala dusun diam 3 menit → SMS ke cadangan; diam 6 menit → dusun ungu dan masuk daftar "perlu ditelepon atau didatangi" BPBD; setiap kenaikan tercatat di lini waktu | T-10 |
| SAAT-13 | Panel status resmi | R2 | Wajib | Menampilkan status-date dan VAR terakhir apa adanya dengan atribusi; nilai sama dengan MAGMA saat dicek manual | T-18 |
| SAAT-14 | Gambar CCTV gunung | R2 | Bisa | Cache 5 menit, mati otomatis di atas 80% kuota | T-44 |
| SAAT-15 | WhatsApp otomatis lewat Fonnte | R4 | Bisa, hanya dengan izin tertulis panitia | Berlabel proprietary, bisa dimatikan | - |
| SAAT-16 | Telepon Keluarga dan ekspor CAP Ack | R7, R2 | Bisa | Berkas Ack lolos skema CAP 1.2; hanya Sudah terima yang diekspor (CAP Ack = penerimaan saja; "sudah diumumkan" tidak punya tipe CAP) | T-44 |
| SAAT-17 | Toa ESP32, bunyi kode, Bluetooth, LoRa | R4 | Tidak sekarang | Slide peta jalan | - |

### A7.4 Pasca-bencana (Access)

| ID | Fitur | Peran | Prioritas | Kriteria penerimaan | Tugas |
|---|---|---|---|---|---|
| PASCA-01 | Input status ruas jalan | R2 | Wajib | Akun BPBD menandai ruas tutup: kolom sumber dan waktu wajib, tercatat di log audit, peta menampilkan ruas dengan label sumber; peran lain ditolak | T-22 |
| PASCA-02 | Analisis jaringan jalan di Colab | Sistem | Wajib | Notebook menghasilkan, untuk 1 koridor dan 2 skenario penutupan, permukiman terlayani per kandidat titik (jangkauan lewat jalan 400 sampai 1.200 m, toleransi 2 km), disimpan sebagai GeoJSON dan CSV di repo beserta atribusi OSM | T-21 |
| PASCA-03 | Perbandingan 3 opsi titik distribusi | R2 | Wajib | Saat BPBD memilih skenario, 3 opsi tampil berdampingan dengan total paket sama, warga belum terlayani, kekurangan paket per permukiman, berlabel SIMULASI; tanpa kata "aman" | T-23 |
| PASCA-04 | Geotag dropping bantuan | R2, R6 | Wajib | Lokasi GPS HP (atau titik di peta kalau GPS ditolak), **isi bantuan per kategori** (minimal satu kategori; jumlah paket 1 sampai 10.000 per kategori; kategori LAINNYA wajib keterangan maks 50 karakter), dan waktu tersimpan | T-24 |
| PASCA-05 | Konfirmasi bantuan tiba dan jadwal ambil | R3, R4 | Wajib | Setelah kepala dusun/posko menekan Bantuan tiba dan mengisi jadwal, **baru** titik terlihat warga dan tombol Bagikan ke WhatsApp muncul | T-25 |
| PASCA-06 | Titik Ambil dan Jadwal di Kabar Warga | R8 | Wajib | Warga hanya melihat titik yang sudah dikonfirmasi, dengan jam konfirmasi, **jenis bantuan yang tersedia** (kategori, tanpa angka stok rinci), dan tulisan "titik ambil yang dikonfirmasi petugas desa" | T-26 |
| PASCA-07 | Persetujuan rencana dengan rujukan rilis MAGMA | R2 | Sebaiknya | Rencana menyimpan teks rilis utuh, sumber, waktu | T-43 |
| PASCA-08 | Kupon QR per kepala keluarga | R4, R6 | Bisa | Kupon tanpa NIK; stok titik berkurang saat dipindai | T-44 |
| PASCA-09 | Hitung ulang rute otomatis di server | Sistem | Tidak sekarang | Slide peta jalan | - |

**Tiga rem aturan lomba di fase pasca:** status jalan selalu diisi manusia dengan sumbernya; rekomendasi MAGMA hanya tampil utuh sebagai rujukan, tidak diubah menjadi radius/zona oleh kode tim; yang dioptimalkan adalah **jarak jangkau paket, bukan bahaya**.

**Kategori bala bantuan (tambahan 12 Des, permintaan Salf):** fase pasca mencakup **semua bala bantuan**, bukan hanya pangan. Kategori baku dipakai di form dropping, kontrak API, skema data, dan layar warga:

| Kode | Label di layar | Contoh isi |
|---|---|---|
| PANGAN | Pangan | Beras, mi instan, makanan siap saji, makanan bayi |
| AIR_BERSIH | Air bersih | Air minum kemasan, jeriken, tablet penjernih |
| OBAT_KESEHATAN | Obat dan kesehatan | Obat-obatan dasar, P3K, obat mata dan pernapasan |
| SELIMUT_PAKAIAN | Selimut dan pakaian | Selimut, pakaian, sarung, perlengkapan bayi |
| TERPAL_TENDA | Terpal dan tenda | Terpal, tenda, tikar, alas tidur |
| MASKER | Masker | Masker untuk abu vulkanik |
| KEBERSIHAN | Perlengkapan kebersihan | Sabun, pembalut, popok, perlengkapan mandi |
| LAINNYA | Lainnya (tulis keterangan) | Lampu, senter, alat masak, dan lainnya |

**Batas lingkup (keputusan):** kategori bantuan **hanya label** pada dropping dan titik ambil. CALDERA **tidak** mengelola inventaris penuh (tanpa gudang, tanpa stok masuk-keluar, tanpa permintaan per keluarga). Lingkup MVP tetap: 1 koridor, 2 skenario penutupan, 3 opsi titik. Analisis jarak jangkau di Colab tetap menghitung **paket bantuan gabungan** (asumsi 1 paket gabungan per rumah), karena jarak jangkau titik tidak bergantung pada jenis isi paket. Pengurangan stok per kategori saat warga mengambil (kupon QR) tetap fitur Bisa.

## A8. Aturan produk yang tidak boleh dilanggar

1. Teks resmi PVMBG tampil **kata per kata**: tidak diringkas, diterjemahkan, ditulis ulang. Status dan tingkat aktivitas sama dengan sumber MAGMA. **Dilarang memprakirakan atau menafsir ulang status gunung.**
2. Urutan dusun disebut **"urutan kirim"**. Layar menulis "berada di area pesan CAP PVMBG", tidak pernah "dalam bahaya".
3. Warna tanda terima **tidak memakai hijau, kuning, oranye, merah** (warna tingkat aktivitas).
4. Tidak memakai logo PVMBG, Badan Geologi, atau Kementerian ESDM.
5. Semua panggilan API MAGMA **hanya dari server**. Peramban tidak pernah memegang token.
6. Saat lomba semua orang, nomor, dusun, tanda terima = **data sintetis**. SMS hanya ke HP anggota tim.
7. Tidak ada klaim "AI-powered" di aplikasi, README, atau video.
8. Tidak ada kata "aman" untuk tempat atau jalur.

## A9. Data, API, dan kontrak antarbagian

### A9.1 Jadwal panggilan API MAGMA

Angka kuota (60/menit, 5.000/hari per app_id, reset 07.00 WIB; login sukses maks 1x/jam, 10 gagal/jam → 429 + Retry-After) berasal dari catatan 10 Des dan **belum dicek ulang** (A15). Base URL dan jalur pasti ada di dokumentasi Postman dari panitia dan tab "Dokumentasi API MAGMA". **Revisi 12 Des:** dokumentasi itu boleh dibaca anggota dan coding agent; yang dilarang adalah kredensial (App ID, Secret Key, token). **Jangan menaruh respons data asli di repo atau dokumen publik**, dan sebaiknya tidak menempelkannya ke prompt (NDA pasal 6, lihat Bagian U).

| Endpoint | Jadwal | Panggilan/hari | Dipakai untuk |
|---|---|---|---|
| status-date | Tiap 60 detik | 1.440 | Pemicu kejadian, panel status |
| ven/latest | Tiap 120 detik | 720 | Pemicu kejadian letusan |
| var per gunung demo | Tiap 30 menit | 48 | Panel status, rujukan rencana pasca |
| my-location per dusun | Sekali, lalu disimpan | ~12 | Label KRB, urutan kirim |
| Feed CAP + pesan CAP | Feed tiap 60 detik; pesan sekali per entri | Di luar kuota v2 menurut dokumentasi | Pemicu kejadian, poligon area |
| WMS KRB (Sebaiknya) | Lewat server, cache | Kecil | Layer peta |
| CCTV (Bisa) | Saat dasbor dibuka, cache 5 menit | Maks 300 | Panel CCTV |
| **Total bertoken** | - | **~2.200 sampai 2.500** | Rem: 50/menit, berhenti di 4.500/hari |

Catatan: detail Laporan Khusus dan ground-movement/latest menambah penghitung tayangan PVMBG, jadi selalu di-cache.

### A9.2 Entitas data

| Entitas | Isi utama | Nyata / sintetis | Pemilik skema |
|---|---|---|---|
| CacheAPI | Endpoint, jawaban, waktu ambil, batas segar | Nyata, **tidak masuk repo** | Acan |
| Kejadian | Sumber, kode pendek, teks resmi utuh, SHA-256, status (Actual, Exercise, Simulasi) | Nyata atau simulasi | Acan |
| Dusun | Nama, koordinat, jumlah rumah, label KRB, di dalam poligon CAP atau tidak | Sintetis, koordinat OSM | Gian |
| Kontak | Peran, nama, nomor, dusun, urutan eskalasi | Sintetis / HP tim | Gian |
| Akun | Peran, email, hash sandi | Sintetis | Alifian |
| TandaTerima | Kejadian, dusun, orang, jenis (terima/umumkan), jalur (SMS/web), waktu | Hasil sistem | Acan |
| BacaWarga | Kejadian, dusun, token perangkat, jenis (baca/di titik kumpul), waktu | Hasil sistem, hapus 30 hari | Acan |
| IsianManual | Kejadian, dusun, jumlah rumah tanpa HP, waktu | Hasil sistem | Acan |
| RuasJalan | Geometri, status, sumber, waktu, pengisi | Sintetis berlabel simulasi | Gian |
| OpsiTitik | Skenario, titik, paket, terlayani, belum terlayani | Hasil Colab | Gian |
| Dropping | Titik, GPS, isi per kategori bantuan (kategori + jumlah paket), total paket, pengisi, waktu, konfirmasi tiba, jadwal ambil | Hasil sistem | Salwa |
| LogAudit | Siapa, tindakan, objek, waktu | Hasil sistem | Acan |

### A9.3 Kontrak API internal (ringkas; contoh JSON lengkap di Bagian B5)

Acan boleh mengubah nama jalur **asal diumumkan di grup dan tabel ini diperbarui**. Semua jawaban berisi data MAGMA membawa objek `atribusi`.

| Metode dan jalur | Fungsi | Siapa boleh | Fitur |
|---|---|---|---|
| POST /api/auth/login, POST /api/auth/logout | Masuk/keluar dasbor | R1, R2, R3, R6 | SYS-01 |
| GET /api/status | Status resmi dan VAR terakhir dari cache | Semua | SAAT-13 |
| GET /api/kejadian, GET /api/kejadian/:id | Daftar dan detail kejadian + lini waktu | R1, R2 | SAAT-03 |
| POST /api/simulasi/putar | Memutar skenario simulasi | R1, R2 | SAAT-05 |
| POST /api/kejadian/:id/kirim | Kirim SMS ke dusun sesuai urutan kirim | R2 atau otomatis | SAAT-06 |
| POST /api/sms/webhook | Terima balasan YA/SUDAH dari HP gateway | HP gateway + rahasia bersama | SAAT-06 |
| GET /api/kades/:token | Kabar utuh untuk halaman kepala dusun | Pemegang token | PRA-02, SAAT-07 |
| POST /api/kades/:token/tanda | Sudah terima / Sudah diumumkan dari tombol web | Pemegang token | SAAT-06 |
| POST /api/kades/:token/isian-manual | Jumlah rumah tanpa HP | Pemegang token | SAAT-10 |
| GET /api/peta-diam/:kejadianId | GeoJSON dusun + warna tanda terima | R1, R2 | SAAT-11 |
| GET /api/warga/:kodeDusun | Kabar Warga + titik ambil terkonfirmasi | Publik, batas laju | SAAT-09, PASCA-06 |
| POST /api/warga/:kodeDusun/baca | Saya sudah baca / Saya sudah di titik kumpul | Publik + token perangkat | SAAT-09 |
| POST /api/uji/sms | Kirim SMS uji | R1, R3 | PRA-04 |
| POST /api/ruas, GET /api/ruas | Status ruas jalan | R2 menulis; R2, R3 membaca | PASCA-01 |
| GET /api/opsi-titik?skenario= | Hasil 3 opsi dari Colab | R2 | PASCA-03 |
| POST /api/dropping, POST /api/dropping/:id/konfirmasi | Catat dropping; konfirmasi tiba + jadwal | R2, R6 mencatat; R3, R4 mengonfirmasi | PASCA-04, PASCA-05 |

### A9.4 Format SMS

```
[CALDERA] {KODE4} {TEKS RESMI UTUH}. Sumber: MAGMA Indonesia, PVMBG, {waktu dan zona}. CALDERA bukan kanal peringatan resmi PVMBG. Balas YA {KODE4} kalau sudah terima, SUDAH {KODE4} kalau sudah diumumkan. {tautan bertoken}
```
- Simulasi: diawali `SIMULASI, BUKAN STATUS RESMI`. Uji: diawali `UJI`.
- Teks panjang terpecah jadi beberapa SMS (pulsa naik). **Jangan memotong teks resmi.** Uji dulu berapa bagian yang sampai utuh.

## A10. Kebutuhan non-fungsional

| Kelompok | Kebutuhan | Cara membuktikan |
|---|---|---|
| Keamanan lomba | API hanya dari server; secret di `.env` + `.env.example`; tanpa rahasia di kode dan riwayat git; login maks 1x/jam; cache; polling ≥ 3 detik (kita 60-120 detik); HTTPS; validasi semua masukan dan unggahan; tanpa unggah/admin tanpa autentikasi; hasil `npm audit` / `pip-audit` | Checklist A13 |
| Keamanan tambahan | Token undangan dan kode SMS terikat ke kejadian, dusun, orang; sekali pakai untuk tombol; SMS hanya diterima dari nomor terdaftar | Uji kode dusun lain ditolak |
| Privasi (UU 27/2022 PDP) | Warga tanpa akun, tanpa nama, tanpa GPS; nomor hanya kontak dusun dan relawan; foto tanpa wajah; BacaWarga dihapus 30 hari; layar pertama Kabar Warga menjelaskan data yang dikirim | Tinjauan skema oleh Gian |
| Kinerja | SMS ≤ 60 detik setelah kejadian; Peta Diam berubah ≤ 10 detik setelah balasan; halaman warga < 3 detik di 3G | Uji ujung ke ujung |
| Luring | Kabar Warga dan halaman kepala dusun memakai service worker; kabar terakhir tetap terbuka di mode pesawat dengan jamnya | Uji mode pesawat |
| Aksesibilitas | Huruf min 16 pt di HP (24 pt di Naskah Toa), tombol besar, ikon selain warna | Uji di HP murah |
| Lisensi | Semua runtime open source dengan lisensi jelas; daftar nama, versi, sumber, lisensi di README; atribusi OSM | Daftar komponen |
| NDA | Repo dan video privat; tanpa token atau respons asli; daftar tempat data PVMBG disimpan ditulis di README | Cek T-37 |

## A11. Metrik keberhasilan (ditampilkan saat demo)

| Metrik | Definisi | Target demo | Cara ukur |
|---|---|---|---|
| Waktu semua dusun menjawab | Kejadian terbentuk → dusun terakhir diterima atau ditandai diam | < 6 menit untuk 12 dusun | Lini waktu |
| Waktu semua dusun mengumumkan | Kejadian → Sudah diumumkan terakhir | < 10 menit | Lini waktu |
| Dusun diam terdeteksi | Dusun lewat batas yang naik ke cadangan/BPBD | 100% | Log eskalasi |
| Keutuhan teks | SHA-256 di HP = dari API | 100% | Pemeriksa otomatis |
| Kepala dusun lulus uji | HP yang membalas SMS uji | Semua HP demo | Dasbor desa |
| Perkiraan jangkauan warga | (Saya sudah baca + isian manual) / jumlah rumah | Naik langsung | Dasbor |
| Selisih opsi titik | Belum terlayani opsi terbaik vs terburuk | Terlihat di 2 skenario | Layar 3 opsi |
| Waktu bantuan sampai kabar | Dropping dicatat → titik ambil terlihat warga | < 5 menit | Log audit |
| Kesehatan kuota | Panggilan bertoken/hari | < 3.000 | Panel admin |
| Kepatuhan | Checklist pengumpulan | 20/20 | A13 |

## A12. Milestone, gerbang, tugas, jadwal

### A12.1 Gerbang keputusan (WIB)

| Waktu | Gerbang | Lulus kalau | Kalau tidak lulus |
|---|---|---|---|
| Sab 12 Des 09.00 | Rapat mulai (30 menit) | Semua sudah baca PRD, kontrak API A9.3 disepakati, repo privat siap, tiap orang tahu tugas pertamanya | Gian memutuskan sendiri dan mengumumkan |
| **Sab 12 Des 15.00** | **Gerbang A: rantai dasar** | Kejadian simulasi terbentuk dari cache, muncul di halaman kepala dusun lewat tautan bertoken, tombol Sudah terima mengubah data | Salwa dan Alifian membantu Acan; Web Push dan semua Sebaiknya dibatalkan |
| **Sab 12 Des 23.00** | **Gerbang B: semua Wajib saat bencana** | SMS nyata ke 2 HP tim dengan balasan YA dan SUDAH, eskalasi, Peta Diam, Kabar Warga, semua daring lewat HTTPS | Pasca dikurangi jadi tabel hasil Colab + layar Titik Ambil; Sebaiknya dibatalkan |
| **Min 13 Des 12.00** | **Kunci fitur** | Semua Wajib lulus kriteria saat diuji orang lain | Fitur yang belum lulus disembunyikan dan disebut jujur di README |
| **Min 13 Des 20.00** | **Kirim** | Checklist A13 lengkap | Pakai cadangan sampai 23.59 |

### A12.2 Daftar 44 tugas (semua orang)

Satu baris = satu tugas. "Mulai setelah" = tugas yang harus selesai dulu. Selama menunggu, front-end memakai data contoh JSON (B5). Lapor di grup di akhir tiap blok: selesai apa, macet di mana. Kolom **Rincian** = bagian dokumen ini yang memuat rincian dan prompt agen tugas itu (C = backend, D = front-end, E = GIS, dasbor, QA, video).

| ID | Tugas | Fitur | Prio | Pemilik | Dibantu | Jam | Mulai setelah | Blok | Rincian |
|---|---|---|---|---|---|---|---|---|---|
| T-00 | (Tambahan 12 Des) Buat repo privat, undang tim, lindungi `main`, isi awal (.gitignore, .env.example, AGENTS.md, templat PR); rincian Bagian R | SYS | Wajib | Salwa | Acan | 0,75 | - | Sab, segera | R |
| T-01 | Repo privat, kerangka Next.js, worker polling terpisah, DB, .gitignore, .env.example (**revisi 12 Des: pemilik Salwa**, Acan menyempurnakan) | SYS | Wajib | **Salwa** | Acan | 2 | T-00 | Sab, segera | C, U |
| T-02 | Data contoh JSON tiap endpoint A9.3, disepakati di rapat (**revisi 12 Des: pemilik Salwa**, Acan meninjau) | SYS | Wajib | **Salwa** | Acan | 1 | T-01 | Sab, segera | C, U |
| T-03 | 12 dusun sintetis Semeru (koordinat OSM, jumlah rumah, kontak fiktif dengan nomor HP tim) + impor CSV | PRA-01 | Wajib | Gian | Acan | 3 | - | Sab 09.00 | E |
| T-04 | Klien API MAGMA: login sekali, token terenkripsi, 401/403, Retry-After, stop setelah 3 gagal | SAAT-01 | Wajib | Acan | - | 3 | T-01 | Sab 09.00 | C |
| T-05 | Penjadwal polling, cache + batas segar, rem kuota, panel kuota admin | SAAT-02 | Wajib | Acan | - | 2,5 | T-04 | Sab 09.00 | C |
| T-06 | Pembentuk kejadian, kode pendek, SHA-256, anti ganda, lini waktu | SAAT-03 | Wajib | Acan | - | 2 | T-05 | Sab 12.00 | C |
| T-07 | Mode Simulasi: skenario Semeru historis (Gian) + tombol putar di server (Acan) | SAAT-05 | Wajib | Gian | Acan | 3 | T-06 | Sab 12.00 | E (server di C) |
| T-08 | HP Android gateway: kirim, terima, webhook ke server dengan rahasia bersama | SAAT-06 | Wajib | Alifian | - | 3 | T-01 | Sab 09.00 | C |
| T-09 | Logika SMS: kirim sesuai urutan kirim, parsing YA/SUDAH + kode, hanya nomor terdaftar | SAAT-06 | Wajib | Acan | Alifian | 2,5 | T-06, T-08 | Sab 15.00 | C |
| T-10 | Eskalasi menit 3 → cadangan, menit 6 → BPBD, daftar perlu didatangi, tombol Petugas dikirim | SAAT-12 | Wajib | Acan | - | 2 | T-09 | Sab 15.00 | C |
| T-11 | Tautan undangan bertoken (Acan) + halaman kepala dusun: kabar utuh, dua tombol (Salwa) | PRA-02 | Wajib | Salwa | Acan | 3 | T-02 | Sab 09.00 | D (token di C) |
| T-12 | Layar Naskah Toa | SAAT-07 | Wajib | Salwa | - | 1,5 | T-11 | Sab 12.00 | D |
| T-13 | Tombol Bagikan ke WhatsApp (wa.me) | SAAT-08 | Wajib | Salwa | - | 1,5 | T-11 | Sab 12.00 | D |
| T-14 | Isian manual warga tanpa HP (layar + route) | SAAT-10 | Wajib | Salwa | - | 1,5 | T-11 | Sab 12.00 | D |
| T-15 | Kabar Warga PWA: teks resmi, Saya sudah baca, Saya sudah di titik kumpul, token perangkat, service worker | SAAT-09 | Wajib | Salwa | Acan | 4 | T-02 | Sab 15.00 | D |
| T-16 | Komponen atribusi + penanda data lama | SAAT-04 | Wajib | Salwa | - | 1 | T-02 | Sab 09.00 | D |
| T-17 | Login dasbor, hash sandi, sesi, cek peran di setiap endpoint | SYS-01 | Wajib | Alifian | - | 3 | T-01 | Sab 12.00 | C |
| T-18 | Dasbor BPBD: Peta Diam (Leaflet, OSM, warna, legenda) + panel status resmi | SAAT-11, SAAT-13 | Wajib | Alifian | Gian | 4 | T-03, T-06 | Sab 15.00 | E |
| T-19 | Panduan cara pakai 3 langkah (teks dan gambar Ridho, layar Salwa) | PRA-03 | Wajib | Salwa | Ridho | 1,5 | T-11 | Min 08.00 | D |
| T-20 | SMS uji + penanda belum lulus di dasbor desa | PRA-04 | Wajib | Alifian | - | 1,5 | T-09 | Sab 19.00 | C |
| T-21 | Notebook Colab: graf jalan OSM, 1 koridor, 2 skenario, 3 opsi, ekspor GeoJSON + CSV | PASCA-02 | Wajib | Gian | Ridho | 5 | T-03 | Sab 12.00 | E |
| T-22 | Form + route status ruas jalan (sumber dan waktu wajib), tampil di peta | PASCA-01 | Wajib | Alifian | - | 2 | T-17 | Sab 19.00 | C |
| T-23 | Layar perbandingan 3 opsi (peta + tabel, berlabel SIMULASI) | PASCA-03 | Wajib | Gian | Alifian | 2,5 | T-21 | Sab 19.00 | E |
| T-24 | Geotag dropping: GPS HP, isi per kategori bantuan + jumlah paket (layar + route) | PASCA-04 | Wajib | Salwa | - | 2 | T-17 | Sab 19.00 | D |
| T-25 | Konfirmasi bantuan tiba + jadwal ambil, lalu tombol Bagikan | PASCA-05 | Wajib | Salwa | - | 2 | T-24, T-13 | Sab 19.00 | D |
| T-26 | Layar Titik Ambil dan Jadwal di Kabar Warga | PASCA-06 | Wajib | Salwa | - | 1,5 | T-25, T-15 | Sab 19.00 | D |
| T-27 | Log audit semua perubahan data | SYS-02 | Wajib | Acan | - | 1 | T-17 | Sab 19.00 | C |
| T-28 | Validasi skema semua masukan, batas laju endpoint publik dan webhook | SYS-04 | Wajib | Alifian | - | 2 | T-17 | Sab 19.00 | C |
| T-29 | Deploy VPS, HTTPS (Caddy + Let's Encrypt), worker hidup terus, uji dari HP lain | SYS-03 | Wajib | Alifian | - | 3 | T-01 | Sab 09.00 + Min 08.00 | C |
| T-30 | Uji ujung ke ujung semua kriteria Wajib mengikuti cerita demo A6 | Semua | Wajib | Gian | Semua | 3 | Gerbang B | Min 08.00 | E |
| T-31 | Kirim pertanyaan ke panitia (A15.3), catat jawaban | - | Wajib | Ridho | - | 0,5 | - | Sab 09.00 | E |
| T-32 | Riset pesaing dan selling point, 1 halaman | - | Wajib | Ridho | - | 2 | - | Sab 09.00 | E |
| T-33 | Naskah video + storyboard: satu dusun, tiga fase | - | Wajib | Ridho | Salwa | 2 | T-32 | Sab 12.00 | E |
| T-34 | Rekam layar HP dan laptop, sunting video demo | - | Wajib | Ridho | Salwa | 5 | T-30 | Min 08.00 | E |
| T-35 | README: nama, masalah, fitur, pemakaian API MAGMA, teknologi, instalasi, tautan repo, asisten AI | - | Wajib | Ridho | Acan, Gian | 3 | T-30 | Sab 19.00 + Min 12.00 | E |
| T-36 | npm audit / pip-audit, daftar komponen (nama, versi, sumber, lisensi), cek rahasia di riwayat git | - | Wajib | Acan | Gian | 1,5 | T-30 | Min 12.00 | C |
| T-37 | Cek kepatuhan: atribusi, teks utuh, kata aman, warna, logo, NDA | - | Wajib | Gian | - | 1,5 | T-30 | Min 12.00 | E |
| T-38 | Kemas dan kirim lewat kanal panitia, simpan bukti kirim | - | Wajib | Alifian | Gian | 1 | T-34..T-37 | Min 17.00 | C |
| T-39 | Web Push (`web-push`, kunci VAPID di .env) | SAAT-06B | Sebaiknya | Alifian | - | 3 | Gerbang B, T-29 | Min 08.00 | C |
| T-40 | Layer KRB WMS lewat server | SAAT-11B | Sebaiknya | Gian | Alifian | 2 | Gerbang B, nama layer | Min 08.00 | E |
| T-41 | Latihan berlabel UJI + rapor per dusun | PRA-05 | Sebaiknya | Acan | Salwa | 3 | Gerbang B | Min 08.00 | C |
| T-42 | Foto opsional: JPG/PNG, maks 2 MB, buang metadata lokasi | SAAT-10B | Sebaiknya | Acan | - | 2 | Gerbang B, T-28 | Min 08.00 | C |
| T-43 | Persetujuan rencana dengan rujukan rilis MAGMA | PASCA-07 | Sebaiknya | Acan | - | 1,5 | Gerbang B, T-23 | Min 08.00 | C |
| T-44 | Satu fitur Bisa pilihan Gian (poster QR, kartu resmi, CCTV, CAP Ack, atau kupon QR) | PRA-06/07, SAAT-14/16, PASCA-08 | Bisa | Sesuai pilihan | - | 2 | Semua Sebaiknya selesai | Min 08.00-12.00 | E |

### A12.3 Beban per anggota

| Anggota | Fokus | Jam Wajib | Jam Sebaiknya | Catatan |
|---|---|---|---|---|
| Gian | Data dusun, simulasi, Colab, layar 3 opsi, uji, kepatuhan | 18 | 2 | Koordinator: memimpin rapat, memutuskan di setiap gerbang |
| Salwa | Semua layar kepala dusun, warga, pasca | 19,5 | 0 | Mulai dengan data contoh JSON, tidak menunggu server. **Revisi 12 Des: + T-00, T-01, T-02 → ±23,25 jam** (lihat Bagian U) |
| Acan | Server, klien API, kejadian, SMS, eskalasi, audit | 17,5 (**revisi 12 Des: ±14,5**, T-01/T-02 pindah ke Salwa) | 6,5 | Titik paling padat; Sebaiknya hanya kalau Gerbang B lulus. Juga membantu T-03, T-07, T-11, T-15 (~4 jam) |
| Alifian | HP gateway, login, validasi, Peta Diam, deploy, kirim | 19,5 | 3 | Async: tugas mandiri dengan hasil jelas; lapor tiap blok |
| Ridho | Pertanyaan panitia, riset, panduan, README, video | 12,5 | 0 | Bantu data permukiman untuk Colab (T-21) |

### A12.4 Jadwal per blok (WIB)

| Waktu | Gian | Salwa | Acan | Alifian | Ridho |
|---|---|---|---|---|---|
| Sab 08.00-09.00 | Siapkan rapat | Baca PRD | T-01 repo + kerangka | Baca PRD | Baca PRD |
| Sab 09.00 | Rapat 30 menit | Ikut rapat | T-02 data contoh JSON | Ikut / baca catatan | Ikut rapat |
| Sab 09.30-12.00 | T-03 data dusun | T-16 atribusi, T-11 halaman kepala dusun | T-04 klien API, T-05 polling | T-08 HP gateway, T-29 VPS awal | T-31 panitia, T-32 riset |
| Sab 12.00-15.00 | T-07 skenario simulasi, mulai T-21 | T-12 Naskah Toa, T-13 Bagikan, T-14 isian manual | T-06 kejadian, T-07 tombol putar, token undangan | T-17 login + hak akses | T-33 naskah video, bantu data T-21 |
| **Sab 15.00** | **Gerbang A** | | | | |
| Sab 15.00-19.00 | T-21 Colab | T-15 Kabar Warga | T-09 logika SMS, T-10 eskalasi | T-18 Peta Diam + panel status | Teks + gambar panduan (T-19) |
| Sab 19.00-23.00 | T-23 layar 3 opsi | T-24, T-25, T-26 layar pasca | T-27 log audit, uji rantai SMS | T-20 SMS uji, T-22 ruas, T-28 validasi | Kerangka README (T-35) |
| **Sab 23.00** | **Gerbang B** | | | | |
| Min 08.00-12.00 | T-30 uji E2E; T-40 kalau lulus | T-19 layar panduan, perbaikan | Bug; T-41..T-43 kalau lulus | T-29 deploy final; T-39 kalau lulus | Rekam bahan video |
| **Min 12.00** | **Kunci fitur** | | | | |
| Min 12.00-17.00 | T-37 kepatuhan, README data | Rekam layar HP, uji HP kedua | T-36 audit + komponen, bug | Uji pasang dari nol, bug | T-34 sunting video, T-35 README |
| Min 17.00-20.00 | Cek akhir checklist | Cek tampilan akhir | Cek rahasia riwayat git | T-38 kemas + kirim | Cek video akhir |
| Min 20.00-23.59 | Cadangan | | | | |

## A13. Checklist pengumpulan lomba (20 butir)

Dicentang pemilik, dicek ulang Gian sebelum kirim. Dasar: Peraturan MAGMA API Hack 2026 bagian 6 dan Lampiran Ketentuan Teknis dan Keamanan.

| No | Butir | Dasar | Pemilik | Cara cek |
|---|---|---|---|---|
| 1 | Kode sumber lengkap: bisa dijalankan, dibangun, dikembangkan | Peraturan 6.1 | Acan | Klon bersih di laptop lain, ikuti README |
| 2 | Demo daring lewat HTTPS | Peraturan 6.2; Lampiran 7.1 | Alifian | Buka dari HP jaringan lain, gembok valid |
| 3 | Dokumentasi: nama + deskripsi, masalah, fitur + cara kerja, pemanfaatan API MAGMA, teknologi, instalasi + penggunaan, tautan repo | Peraturan 6.3 | Ridho | Tujuh subjudul di README |
| 4 | Video demo singkat | Peraturan 6.4 | Ridho | Ikut cerita A6, label SIMULASI terlihat |
| 5 | Daftar komponen (library, framework, SDK, dataset OSM, API eksternal) + nama, versi, sumber, lisensi | Peraturan 6.5; Lampiran 10.7 | Acan | Tabel di README |
| 6 | Hasil npm audit / pip-audit dilampirkan | Lampiran 7.2 | Acan | Berkas di repo, dirujuk README |
| 7 | Tanpa secret/token/sandi di kode dan riwayat; ada .env.example | Lampiran 2.5, 7.1 | Acan | Pindai riwayat (gitleaks) |
| 8 | Validasi semua masukan dan unggahan (jenis, ukuran) | Lampiran 7.1 | Alifian | Coba isian salah, berkas besar |
| 9 | Tidak ada unggah/admin tanpa autentikasi | Lampiran 7.1 | Alifian | Buka halaman admin tanpa login |
| 10 | Panggilan API MAGMA dan login hanya dari server | Lampiran 2.6 | Acan | Cari alamat API MAGMA di kode front-end |
| 11 | Login maks 1x/jam, cache, polling ≥ 3 detik | Lampiran 3.2, 3.4 | Acan | Log login, berkas jadwal |
| 12 | Setiap info kebencanaan memuat sumber, waktu, keterangan bukan kanal resmi | Lampiran 8.1 | Salwa | Periksa setiap layar dan SMS |
| 13 | Status dan tingkat aktivitas sama dengan MAGMA, tidak ditafsir ulang | Lampiran 8.2, 8.3 | Gian | Bandingkan dengan MAGMA |
| 14 | Cache tampil dengan waktu pembaruan, tidak tampil terkini kalau kedaluwarsa | Lampiran 8.4 | Salwa | Matikan worker, label berubah |
| 15 | Tanpa logo PVMBG, Badan Geologi, Kementerian ESDM | Lampiran 8.5 | Salwa | Periksa layar dan video |
| 16 | Asisten AI yang dipakai + kegunaannya tercantum | Lampiran 9 | Ridho | Bagian di README |
| 17 | Semua runtime open source; tanpa Firebase, Fonnte, peta proprietary | Lampiran 10 | Gian | Cocokkan daftar komponen |
| 18 | NDA: repo + video privat, data orang sintetis, tanpa respons asli | NDA | Gian | Cek folder fixture dan video |
| 19 | Kirim sebelum 14 Des 00.00 WIB (target Min 20.00) | Peraturan 4.4 | Alifian | Simpan bukti kirim |
| 20 | Kalau kredensial bocor/hilang, lapor panitia segera | Lampiran 2.7 | Acan | Prosedur diketahui semua |

## A14. Risiko

| Risiko | Dampak | Mitigasi | Pemilik |
|---|---|---|---|
| Acan jadi titik macet | Tinggi | Kontrak API + data contoh JSON sejak Sabtu pagi; login, validasi, form pasca dipindah ke Alifian dan Salwa | Gian |
| Alifian sulit dihubungi | Sedang | Tugas mandiri; HP gateway disiapkan paling awal; deploy bisa diambil Acan | Alifian |
| Webhook SMS tidak sampai | Tinggi | Uji di server HTTPS sejak Sabtu pagi; cadangan tombol web di halaman kepala dusun tetap mencatat tanda terima | Alifian |
| Kuota API habis / login terkunci | Tinggi | Jadwal 60-120 detik, rem kuota, token disimpan, stop setelah 3 gagal | Acan |
| Tidak ada kejadian nyata saat penilaian | Sedang | Mode Simulasi data historis bertanggal asli | Gian |
| Lingkup tiga fase terlalu lebar | Tinggi | Gerbang A dan B; pasca bisa turun jadi tabel Colab + satu layar warga | Gian |
| Dianggap menafsir status gunung | Tinggi | Teks utuh, "urutan kirim", warna tanda terima beda, tanpa kata aman | Gian |
| Panitia menganggap wa.me melanggar aturan proprietary | Sedang | Tanya panitia; SMS dan Kabar Warga tetap jalan tanpa WA | Ridho |
| Data pribadi atau NDA bocor | Tinggi | Semua sintetis, repo + video privat, tanpa respons asli | Gian |

## A15. Asumsi, belum terverifikasi, keputusan terbuka

### A15.1 Asumsi

| Hal | Status | Langkah | Pemilik |
|---|---|---|---|
| Kuota 60/menit, 5.000/hari, reset 07.00 WIB | Catatan 10 Des, belum dicek ulang | Cocokkan dengan Postman | Acan |
| Nama layer WMS, geospasial butuh token atau tidak | Belum jelas | Tanya panitia; cadangan my-location | Ridho |
| wa.me dianggap bukan layanan proprietary | Belum dijawab | Tanya panitia | Ridho |
| Membuang tag HTML dari rekomendasi = mengubah data? | Belum dijawab | Tanya panitia; cadangan tampilkan apa adanya | Ridho |
| SMS Gateway for Android meneruskan SMS masuk ke webhook + rahasia bersama | Belum diuji tim | Uji di T-08 sebelum Sab 12.00 | Alifian |
| Teks resmi panjang terkirim utuh sebagai SMS berantai | Belum diuji | Uji dengan teks VAR terpanjang di simulasi | Alifian |
| Web Push di iPhone hanya jalan kalau PWA dipasang ke layar utama | Dokumentasi peramban, belum diuji | Uji kalau T-39 dikerjakan | Alifian |
| Jangkauan titik 400-1.200 m, toleransi 2 km | Dari notulen, sumber teori belum ada | Gian tulis sumber di README | Gian |
| Data jalan dan permukiman OSM cukup untuk koridor demo | Belum dicek | Cek QGIS saat T-21 | Gian |
| Satu HP Android dengan SIM dan pulsa tersedia | Belum dikonfirmasi | Konfirmasi di rapat | Alifian |

### A15.2 Keputusan yang masih ditunggu tim

| Butir | Yang dipakai PRD ini | Diputuskan kapan |
|---|---|---|
| WhatsApp | Tanpa API: tombol wa.me saja. SMS jalur utama (keputusan Salf) | Setelah jawaban panitia |
| Warga tanpa HP | Isian angka kepala dusun (Wajib); foto tanpa wajah = Sebaiknya | Rapat Sab 09.00 |
| Isi edukasi | Cara memakai CALDERA (Wajib); kartu resmi PVMBG/BNPB = Bisa | Rapat Sab 09.00 |
| Lingkup pasca | 1 koridor, 2 skenario, 3 opsi, dropping + konfirmasi; kupon QR = Bisa | Rapat Sab 09.00 |
| Login | Hanya BPBD, desa/posko, relawan, admin; kepala dusun lewat token; warga tanpa akun | Rapat Sab 09.00 |
| Notifikasi web | Web Push standar tanpa Firebase, Sebaiknya | Rapat Sab 09.00 |
| Nama produk | CALDERA, menunggu voting | Sebelum rekam video Minggu |
| Jenis bantuan pasca (diputuskan Salf, 12 Des) | Semua bala bantuan dengan 8 kategori (A7.4). Kategori hanya label pada dropping dan titik ambil, **bukan** manajemen inventaris penuh. Lingkup MVP tetap 1 koridor, 2 skenario, 3 opsi | Sudah diputuskan |

### A15.3 Pertanyaan untuk panitia (T-31)

1. Bolehkah tombol Bagikan ke WhatsApp memakai tautan wa.me tanpa API dan tanpa SDK WhatsApp?
2. Apa nama layer WMS KRB untuk Semeru, dan apakah endpoint geospasial wajib token?
3. Apakah membuang tag HTML dari kolom rekomendasi untuk tampilan dianggap mengubah data?
4. Bolehkah teks keterangan level PVMBG dan buku saku BNPB disalin apa adanya dengan sumber?
5. Apakah dokumentasi API boleh dibagikan di dalam tim lewat dokumen privat?
6. (Tambahan dari dokumen ini) Kalau aplikasi SMS gateway dipakai dalam mode cloud bawaannya (server pihak ketiga), apakah itu dihitung layanan proprietary? Rencana kita: mode server privat/lokal supaya tidak perlu.
7. (Tambahan, lihat P8.3) Bolehkah tampilan web di-hosting di Vercel (layanan hosting proprietary) sementara backend, data, dan seluruh panggilan API MAGMA berjalan di server kami sendiri dengan komponen open source?
8. (Tambahan, lihat Q1) Berapa durasi maksimal video demo, format apa, dan diunggah ke mana? Apakah video harus tidak publik karena NDA? Lewat kanal/formulir apa hasil karya dikumpulkan?

## A16. Sumber

- Atlassian, PRD: https://www.atlassian.com/agile/product-management/requirements
- Aha!, PRD templates: https://aha.io/roadmapping/guide/requirements-management/what-is-a-good-product-requirements-document-template
- Lenny's Product Requirements template: https://www.atlassian.com/software/confluence/templates/lennys-product-requirements
- MoSCoW: https://en.wikipedia.org/wiki/MoSCoW_method
- GOV.UK, acceptance criteria: https://technology.blog.gov.uk/2015/03/04/creating-better-acceptance-criteria-for-user-stories/
- SMS Gateway for Android (capcom6), README dan webhook: https://github.com/capcom6/android-sms-gateway
- Peraturan MAGMA API Hack 2026 + Lampiran Ketentuan Teknis dan Keamanan (PDF di folder proyek).
- Tab CALDERA (Konsep Final), PRD Final CALDERA, PRD Estafet, gian, Dokumentasi API MAGMA, Audit Kelayakan; notulen kickoff.
---

## A17. Rencana lanjutan: tanda terima lewat Bluetooth (belum dibangun)

**Status: rencana. Tidak ada di versi lomba; jangan ditampilkan atau diklaim sebagai fitur yang sudah jalan.**

**Masalah:** kalau menara seluler mati, tanda terima dari dusun tidak sampai ke BPBD, padahal kabarnya mungkin sudah diumumkan.

**Gagasan:** aplikasi pendamping Android meneruskan **tanda terima** dari HP ke HP lewat Bluetooth Low Energy sampai bertemu HP yang punya sinyal, lalu HP itu mengirimnya ke server.

| Hal | Rancangan awal |
|---|---|
| Isi paket | kode kejadian, kode dusun, status (diterima atau diumumkan), jam, tanda tangan. Tanpa nama, nomor HP, atau lokasi |
| Teks resmi | tidak dikirim di tahap pertama (terlalu panjang untuk paket kecil) |
| Kenapa perlu aplikasi | peramban tidak bisa memancarkan Bluetooth ke HP lain, jadi PWA saja tidak cukup |
| Keamanan | paket harus ditandatangani dan diperiksa server; paket ganda dibuang; jumlah loncatan dibatasi |
| Batasan | hanya menjangkau HP yang berdekatan dan memasang aplikasi; antar-dusun yang berjauhan bisa putus |
| Uji sebelum dipakai | jarak nyata, baterai, dan HP murah di lapangan |

Selama belum ada, dusun yang tidak bisa menjawab tetap tampil **Diam** di Peta Diam dan didatangi atau dipanggil lewat HT.

# BAGIAN B. AGENTS.md: PANDUAN UNTUK MANUSIA DAN CODING AGENT 

> Salin bagian ini apa adanya ke `AGENTS.md` di akar repo, lalu buat `CLAUDE.md` berisi satu baris: `Baca AGENTS.md`. Agen apa pun (Claude Code, Cursor, Copilot, Codex, dll.) harus membaca bagian ini sebelum menulis kode. Struktur folder, nama variabel, dan paket di bawah adalah **usulan** untuk disepakati di rapat; kalau Acan mengubahnya, perbarui bagian ini di repo.

## B1. Ringkasan proyek untuk agen

CALDERA adalah PWA Next.js untuk satu kabupaten demo (lereng Semeru) dengan tiga fase: **pra** (latihan cara pakai, SMS uji), **saat** (kejadian dari data resmi MAGMA → SMS ke kepala dusun → balasan YA/SUDAH → eskalasi → Peta Diam → Kabar Warga), **pasca** (status ruas jalan dari BPBD, 3 opsi titik distribusi hasil Colab, geotag dropping, konfirmasi tiba, titik ambil untuk warga). Detail fitur dan kriteria penerimaan: Bagian A7. Aturan produk: Bagian A8.

## B2. Stack (semua open source)

| Lapisan | Pilihan | Lisensi | Catatan |
|---|---|---|---|
| Web + BFF | Next.js (App Router) + TypeScript, PWA | MIT | Route handler di `src/app/api/**` |
| Worker | Proses Node terpisah (`worker/index.ts`, dijalankan `tsx` atau hasil build) dikelola systemd/pm2 | MIT | Polling MAGMA + tick eskalasi tiap 15 detik. **Bukan** fungsi serverless |
| DB | PostgreSQL + PostGIS. **Status 12 Des malam: repo memakai SQLite** (cadangan yang diizinkan; lihat Bagian V3) | PostgreSQL License | Akses lewat Prisma (Apache-2.0) |
| Validasi | Zod | MIT | Skema dipakai bersama server dan klien (`src/lib/schema/`) |
| Hash sandi | `@node-rs/argon2` atau `bcryptjs` | MIT | Argon2id lebih disukai |
| Peta | **Leaflet langsung** + ubin OSM + GeoJSON | BSD-2-Clause | **Jangan pakai `react-leaflet`**: lisensinya Hippocratic-2.1 (dicek di npm 12 Des), bukan lisensi OSI. Bungkus Leaflet sendiri di komponen client |
| Web Push (Sebaiknya) | `web-push` + VAPID | MPL-2.0 | Tanpa SDK Firebase |
| SMS | SMS Gateway for Android (capcom6) di HP Android tim | Apache-2.0 | Lihat B7 untuk mode server |
| QR (Bisa) | Pembuat/pemindai QR open source | Cek saat dipakai | Poster dan kupon |
| Analisis jalan | Python di Colab: OSMnx, NetworkX, GeoPandas; QGIS untuk cek | MIT / BSD / GPL (QGIS hanya alat) | Hasil disimpan sebagai GeoJSON + CSV di `data/gis/` |
| HTTPS | Caddy (otomatis Let's Encrypt) di satu VPS | Apache-2.0 | |
| Audit | `npm audit`, `pip-audit`, `gitleaks` | | Hasil di `docs/audit/` |

## B3. Struktur repo (usulan)

```
caldera/
├─ AGENTS.md                # bagian B ini
├─ CLAUDE.md                # "Baca AGENTS.md"
├─ README.md                # T-35 (Ridho)
├─ .env.example             # semua nama variabel, nilai kosong
├─ .gitignore               # .env*, data/cache/, *.sqlite, node_modules
├─ prisma/
│  ├─ schema.prisma         # B6 (Acan)
│  └─ seed.ts               # impor data sintetis
├─ worker/
│  ├─ index.ts              # loop polling + eskalasi
│  └─ jadwal.ts             # interval per endpoint (A9.1)
├─ src/
│  ├─ app/
│  │  ├─ login/             # SYS-01
│  │  ├─ bpbd/              # dasbor R2: peta-diam, kejadian, ruas, opsi-titik, dropping
│  │  ├─ desa/              # dasbor R3: dusun, kontak, uji SMS, konfirmasi bantuan
│  │  ├─ relawan/           # R6: dropping
│  │  ├─ admin/             # R1: kuota, log, simulasi
│  │  ├─ k/[token]/         # halaman kepala dusun (R4/R5): kabar, toa, bagikan, isian
│  │  ├─ w/[kodeDusun]/     # Kabar Warga (R8), publik
│  │  └─ api/**             # kontrak B5
│  ├─ components/           # Atribusi, Merek, Ikon, PetaLeaflet, TombolBesar, ...
│  ├─ lib/
│  │  ├─ magma/             # SERVER ONLY: client.ts, quota.ts, cache.ts, kejadian.ts
│  │  ├─ sms/               # gateway.ts (kirim), parse.ts (YA/SUDAH), format.ts
│  │  ├─ auth/              # sesi, cekPeran(), token undangan
│  │  ├─ schema/            # Zod
│  │  ├─ audit.ts
│  │  ├─ atribusi.ts        # bangun objek atribusi + cek segar
│  │  └─ db.ts
│  └─ mocks/                # data contoh JSON B5 (T-02) untuk front-end
├─ public/
│  ├─ manifest.webmanifest
│  ├─ sw.js                 # service worker (luring + push)
│  └─ panduan/              # gambar panduan T-19
├─ data/
│  ├─ sintetis/             # dusun.csv, kontak.csv (fiktif), akun.csv
│  ├─ simulasi/             # skenario Semeru historis (lihat aturan NDA B8)
│  └─ gis/                  # koridor.geojson, ruas.geojson, permukiman.geojson, opsi_titik.csv, skenario_*.geojson
├─ notebooks/
│  └─ pasca_jaringan_jalan.ipynb   # T-21
└─ docs/
   ├─ audit/                # npm-audit.txt, pip-audit.txt, gitleaks.txt
   ├─ KOMPONEN.md           # daftar komponen + lisensi
   └─ AI.md                 # asisten AI yang dipakai + kegunaan (wajib lomba)
```

## B4. Variabel lingkungan (`.env.example`)

```dotenv
# Aplikasi
PUBLIC_BASE_URL=            # https://domain-demo
DATABASE_URL=
SESSION_SECRET=             # 32+ byte acak
TOKEN_ENC_KEY=              # 32 byte base64, untuk enkripsi token MAGMA di DB (AES-256-GCM)

# MAGMA API (hanya server)
MAGMA_BASE_URL=
MAGMA_APP_ID=
MAGMA_SECRET_KEY=
MAGMA_GUNUNG_DEMO=          # kode gunung demo
QUOTA_MAX_PER_MIN=50
QUOTA_MAX_PER_DAY=4500
QUOTA_SOFT_STOP_PCT=80

# SMS gateway
SMS_GATEWAY_URL=            # alamat API gateway (lokal/privat)
SMS_GATEWAY_USER=
SMS_GATEWAY_PASS=
SMS_WEBHOOK_SECRET=         # rahasia bersama untuk /api/sms/webhook

# Eskalasi (menit)
ESKALASI_MENIT_CADANGAN=3
ESKALASI_MENIT_BPBD=6

# Web Push (Sebaiknya)
VAPID_PUBLIC_KEY=
VAPID_PRIVATE_KEY=
VAPID_SUBJECT=mailto:
```
Nilai asli **hanya** di `.env` lokal dan di VPS. Tidak pernah di repo, chat grup, dokumen, atau prompt AI.

## B5. Kontrak API dengan contoh JSON (draf T-02)

Semua contoh di bawah **fiktif**. Teks resmi diganti `"<TEKS RESMI CONTOH, FIKTIF>"`; jangan pernah mengganti dengan respons asli MAGMA di repo.

**Objek bersama**

```json
// Atribusi: wajib di setiap jawaban yang memuat data MAGMA
"atribusi": {
  "sumber": "MAGMA Indonesia, PVMBG",
  "waktuData": "2026-12-12T10:00:00+07:00",
  "diambilPada": "2026-12-12T10:00:42+07:00",
  "keterangan": "CALDERA bukan kanal peringatan resmi PVMBG",
  "segar": true,
  "simulasi": false
}
// Galat standar
{ "error": { "kode": "VALIDASI", "pesan": "jumlah melebihi jumlah rumah", "field": "jumlahRumah" } }
```
Kode galat: `VALIDASI` 400, `TIDAK_LOGIN` 401, `DILARANG` 403, `TIDAK_ADA` 404, `TERLALU_SERING` 429, `SERVER` 500.

**Status warna Peta Diam** (enum dipakai semua bagian): `BELUM_DIKIRIM` (abu-abu), `DITERIMA` (biru muda, 1 centang), `DIUMUMKAN` (biru tua, 2 centang), `DIAM` (ungu, tanda seru). Warna hex usulan: abu `#9CA3AF`, biru muda `#60A5FA`, biru tua `#1E3A8A`, ungu `#7C3AED`.

**POST /api/auth/login**
```json
// req
{ "email": "rina.bpbd@contoh.id", "sandi": "********" }
// res 200 (set-cookie sesi httpOnly, secure, sameSite=lax, 8 jam)
{ "akun": { "id": "a_01", "peran": "R2", "nama": "Rina (fiktif)" } }
```

**GET /api/status**
```json
{
  "gunung": { "kode": "SMR", "nama": "Semeru" },
  "status": { "teksResmi": "<TEKS STATUS CONTOH, FIKTIF>", "berlakuSejak": "2026-12-12T09:00:00+07:00" },
  "varTerakhir": { "teksResmi": "<TEKS VAR CONTOH, FIKTIF>", "rekomendasiResmi": "<TEKS REKOMENDASI CONTOH, FIKTIF>", "periode": "2026-12-12 06:00-12:00 WIB" },
  "atribusi": { "...": "lihat objek bersama" }
}
```

**GET /api/kejadian/:id**
```json
{
  "id": "kj_01", "kode": "KQ7M", "status": "SIMULASI",
  "sumber": "status-date", "teksResmi": "<TEKS RESMI CONTOH, FIKTIF>",
  "sha256": "9f2c...e1", "dibuatPada": "2026-12-12T10:01:00+07:00",
  "tanggalAsliData": "2025-11-19",
  "lini": [
    { "waktu": "2026-12-12T10:01:05+07:00", "jenis": "SMS_TERKIRIM", "dusun": "DSN01", "ke": "KADUS" },
    { "waktu": "2026-12-12T10:02:10+07:00", "jenis": "DITERIMA", "dusun": "DSN01", "jalur": "SMS" },
    { "waktu": "2026-12-12T10:04:05+07:00", "jenis": "ESKALASI_CADANGAN", "dusun": "DSN02" }
  ],
  "atribusi": { "...": "..." }
}
```

**POST /api/simulasi/putar** `{ "skenarioId": "semeru-2025-11-19" }` → `{ "kejadianId": "kj_01" }`

**POST /api/kejadian/:id/kirim** `{ "dusun": ["DSN01","DSN02"] }` (kosong = semua sesuai urutan kirim) → `{ "terjadwal": 12 }`

**POST /api/sms/webhook** (dari HP gateway; lihat B7 untuk rahasia bersama)
```json
{ "id": "evt_1", "event": "sms:received", "deviceId": "dev_1",
  "payload": { "messageId": "msg_1", "sender": "+62812xxxxxxx", "message": "YA KQ7M", "receivedAt": "2026-12-12T10:02:10.000+07:00" } }
```
→ `200 { "ok": true }` selalu (jangan bocorkan apakah nomor terdaftar); hasil parsing dicatat di lini waktu atau log "SMS_TIDAK_DIKENAL".

**GET /api/kades/:token**
```json
{
  "dusun": { "kode": "DSN01", "nama": "Dusun Contoh Satu", "jumlahRumah": 84 },
  "peran": "R4",
  "kejadianAktif": {
    "id": "kj_01", "kode": "KQ7M", "status": "SIMULASI", "teksResmi": "<TEKS RESMI CONTOH, FIKTIF>",
    "sha256": "9f2c...e1", "tandaSaya": "DITERIMA",
    "tautanWarga": "https://domain/w/DSN01?k=kj_01",
    "teksBagikanWa": "[CALDERA] SIMULASI, BUKAN STATUS RESMI ... <TEKS RESMI CONTOH, FIKTIF> ... Sumber: MAGMA Indonesia, PVMBG ... https://domain/w/DSN01?k=kj_01"
  },
  "isianManual": { "jumlahRumah": 6, "waktu": "2026-12-12T10:06:00+07:00" },
  "atribusi": { "...": "..." }
}
```
**(Revisi 12 Des)** Layar Naskah Toa dan field `naskahToa` dihapus.

**POST /api/kades/:token/tanda** `{ "kejadianId": "kj_01", "jenis": "DITERIMA" | "DIUMUMKAN" }` → `{ "ok": true, "tandaSaya": "DIUMUMKAN" }`

**POST /api/kades/:token/isian-manual** `{ "kejadianId": "kj_01", "jumlahRumah": 6 }` → 400 kalau bukan bilangan bulat ≥ 0 atau > jumlahRumah dusun.

**GET /api/peta-diam/:kejadianId** (GeoJSON)
```json
{ "type": "FeatureCollection",
  "features": [ { "type": "Feature", "geometry": { "type": "Point", "coordinates": [112.92, -8.16] },
    "properties": { "kode": "DSN01", "nama": "Dusun Contoh Satu", "status": "DIUMUMKAN", "urutanKirim": 1,
      "diAreaCap": true, "labelKrb": "<LABEL DARI my-location>", "jumlahRumah": 84,
      "bacaWarga": 23, "isianManual": 6, "perluDidatangi": false } } ],
  "atribusi": { "...": "..." } }
```
`bacaWarga` < 3 dikirim sebagai `"<3"` (string) supaya tidak bisa menebak individu.

**GET /api/warga/:kodeDusun**
```json
{ "dusun": { "kode": "DSN01", "nama": "Dusun Contoh Satu" },
  "kabar": { "kejadianId": "kj_01", "status": "SIMULASI", "teksResmi": "<TEKS RESMI CONTOH, FIKTIF>", "sha256": "9f2c...e1" },
  "titikKumpul": [ { "nama": "Titik kumpul yang ditetapkan BPBD: Balai Dusun (fiktif)", "lat": -8.15, "lng": 112.93 } ],
  "titikAmbil": [ { "id": "dr_01", "nama": "Titik ambil yang dikonfirmasi petugas desa: Pos Ronda RT 2 (fiktif)", "lat": -8.17, "lng": 112.94, "jadwal": "Senin 14 Des, 09.00-12.00 WIB", "jenisBantuan": ["PANGAN", "AIR_BERSIH", "MASKER"], "dikonfirmasiPada": "2026-12-12T15:10:00+07:00" } ],
  "atribusi": { "...": "..." } }
```

**POST /api/warga/:kodeDusun/baca** header `X-Token-Perangkat: <uuid acak dari localStorage>`; body `{ "kejadianId": "kj_01", "jenis": "BACA" | "DI_TITIK_KUMPUL" }` → idempoten per (perangkat, kejadian, jenis).

**POST /api/uji/sms** `{ "dusun": ["DSN01"] }` → `{ "terkirim": 1 }`; status lulus muncul di dasbor desa.

**POST /api/ruas** `{ "ruasId": "osm_123456", "status": "TUTUP" | "BUKA", "sumber": "BPBD Kab. Contoh", "waktu": "2026-12-12T14:00:00+07:00", "catatan": "opsional, maks 200" }`; **GET /api/ruas** → GeoJSON LineString dengan properti `status`, `sumber`, `waktu`, `pengisi`, `simulasi: true`.

**GET /api/opsi-titik?skenario=S1**
```json
{ "skenario": "S1", "label": "SIMULASI", "totalPaket": 600,
  "opsi": [ { "id": "A", "titik": [ { "id": "T1", "lat": -8.2, "lng": 112.9, "paket": 300 } ],
              "wargaTerlayani": 1820, "wargaBelumTerlayani": 410,
              "kekuranganPerPermukiman": [ { "permukiman": "P07", "kurangPaket": 35 } ] } ],
  "atribusiOsm": "© OpenStreetMap contributors (ODbL)" }
```

**POST /api/dropping**
```json
{ "lat": -8.17, "lng": 112.94, "sumberLokasi": "GPS",
  "dusunTujuan": "DSN01",
  "isi": [ { "kategori": "PANGAN", "jumlahPaket": 80 },
           { "kategori": "AIR_BERSIH", "jumlahPaket": 40 },
           { "kategori": "LAINNYA", "jumlahPaket": 10, "keterangan": "senter" } ] }
```
→ `{ "id": "dr_01", "totalPaket": 130 }`. `sumberLokasi`: `"GPS" | "PETA"`. `kategori` salah satu dari: `PANGAN, AIR_BERSIH, OBAT_KESEHATAN, SELIMUT_PAKAIAN, TERPAL_TENDA, MASKER, KEBERSIHAN, LAINNYA`. Satu kategori tidak boleh muncul dua kali; `keterangan` wajib untuk LAINNYA. (Bentuk lama dengan `jumlahPaket` tunggal boleh diterima sebagai `PANGAN`? **Tidak**: tolak supaya data konsisten.)
**POST /api/dropping/:id/konfirmasi** `{ "tiba": true, "jadwalAmbil": "Senin 14 Des, 09.00-12.00 WIB" }` → `{ "ok": true, "teksBagikanWa": "..." }`. Untuk R4 dipanggil lewat token kepala dusun (`/api/kades/:token/dropping/:id/konfirmasi`, alias boleh dibuat Acan).

## B6. Skema data (sketsa Prisma, pemilik Acan)

```prisma
enum Peran { R1 R2 R3 R4 R5 R6 R7 R8 }
enum StatusKejadian { ACTUAL EXERCISE SIMULASI }
enum JenisTanda { DITERIMA DIUMUMKAN }
enum Jalur { SMS WEB PUSH }
enum KategoriBantuan { PANGAN AIR_BERSIH OBAT_KESEHATAN SELIMUT_PAKAIAN TERPAL_TENDA MASKER KEBERSIHAN LAINNYA }

model CacheApi    { id String @id @default(cuid()) endpoint String @unique jawaban Json diambilPada DateTime segarSampai DateTime }
model TokenMagma  { id Int @id @default(1) tokenEnc String iv String tag String dibuatPada DateTime gagalBeruntun Int @default(0) }
model KuotaHarian { tanggal String @id jumlah Int perMenit Json }
model Kejadian    { id String @id @default(cuid()) kode String @unique sumber String teksResmi String sha256 String status StatusKejadian tanggalAsliData String? dibuatPada DateTime @default(now()) kunciAntiGanda String @unique }
model Dusun       { kode String @id nama String lat Float lng Float jumlahRumah Int labelKrb String? diAreaCap Boolean @default(false) urutanKirim Int desaId String }
model Kontak      { id String @id @default(cuid()) dusunKode String peran Peran nama String nomor String urutan Int lulusUji Boolean @default(false) }
model Akun        { id String @id @default(cuid()) email String @unique peran Peran nama String hashSandi String desaId String? }
model Undangan    { tokenHash String @id kontakId String dusunKode String kedaluwarsa DateTime }
model TandaTerima { id String @id @default(cuid()) kejadianId String dusunKode String kontakId String jenis JenisTanda jalur Jalur waktu DateTime @default(now()) @@unique([kejadianId, dusunKode, jenis]) }
model Eskalasi    { id String @id @default(cuid()) kejadianId String dusunKode String tahap Int waktu DateTime @default(now()) petugasDikirim Boolean @default(false) }
model BacaWarga   { id String @id @default(cuid()) kejadianId String dusunKode String tokenPerangkat String jenis String waktu DateTime @default(now()) @@unique([kejadianId, tokenPerangkat, jenis]) }
model IsianManual { id String @id @default(cuid()) kejadianId String dusunKode String jumlahRumah Int waktu DateTime @default(now()) }
model RuasJalan   { id String @id status String sumber String waktu DateTime pengisiId String geom Json }
model Dropping    { id String @id @default(cuid()) lat Float lng Float sumberLokasi String jumlahPaket Int dusunKode String pengisiId String waktu DateTime @default(now()) tiba Boolean @default(false) jadwalAmbil String? dikonfirmasiPada DateTime? }
model IsiDropping { id String @id @default(cuid()) droppingId String kategori KategoriBantuan jumlahPaket Int keterangan String? @@unique([droppingId, kategori]) }
// Dropping.jumlahPaket = total semua kategori (disimpan untuk tampilan cepat). Kategori hanya label, bukan inventaris.
model LogAudit    { id String @id @default(cuid()) siapa String tindakan String objek String waktu DateTime @default(now()) }
```
Nomor HP di log selalu disamarkan (`+62812****1234`). Token undangan hanya disimpan sebagai `sha256(token)` dan dibandingkan constant-time (pola dari Panenin, Bagian F3); token mentah hanya muncul sekali di tautan undangan.

## B7. SMS gateway: cara pasang yang patuh aturan

Fakta dari README resmi (dicek 12 Des 2026):
- **SMS Gateway for Android** (`capcom6/android-sms-gateway`, Apache-2.0) punya tiga mode: **Local Server** (API jalan di HP, port 8080, basic auth), **Cloud** (server `api.sms-gate.app` milik pengembang), dan **Private Server** (server `android-sms-gateway/server`, Apache-2.0, kita host sendiri).
- README server menulis bahwa server meneruskan perintah ke HP **lewat Firebase Cloud Messaging**, dan mode privat me-*relay* push lewat server upstream. Artinya mode Cloud dan Private tetap menyentuh layanan proprietary (Firebase) dan pihak ketiga.
- Kirim SMS (mode lokal): `POST http://<ip-hp>:8080/message` dengan basic auth dan body `{"textMessage":{"text":"..."},"phoneNumbers":["+62..."]}`. Swagger lengkap ada di HP: `http://<ip-hp>:8080/docs`.
- Webhook: `POST http://<ip-hp>:8080/webhooks` body `{"id":"caldera-in","url":"https://<domain>/api/sms/webhook?k=<rahasia>","event":"sms:received"}`. Webhook dikirim **langsung dari HP** (HP butuh internet keluar) dan URL harus HTTPS bersertifikat valid. Event lain yang berguna: `sms:sent`, `sms:delivered`, `sms:failed`, `system:ping`.
- Contoh payload `sms:received`: `{"id":"evt_..","webhookId":"caldera-in","event":"sms:received","deviceId":"..","payload":{"messageId":"..","sender":"+62..","recipient":"+62..","simNumber":1,"message":"YA KQ7M","receivedAt":"2026-12-12T10:02:10.000+07:00"}}`.

**Keputusan yang disarankan (Alifian memutuskan di T-08, lapor di grup):**
1. **Utama: mode Local Server + terowongan WireGuard** antara HP dan VPS (aplikasi WireGuard Android, Apache-2.0, open source). Server CALDERA memanggil `http://10.8.0.2:8080/message` lewat terowongan; webhook dari HP ke domain HTTPS. Tidak ada Firebase, tidak ada pihak ketiga.
2. **Cadangan demo:** HP dan laptop server di Wi-Fi yang sama (tanpa terowongan) untuk rekaman video, dengan server demo yang juga bisa diakses lewat HTTPS.
3. **Cadangan terakhir:** mode Cloud/Private hanya kalau dua cara di atas gagal sebelum Gerbang B, ditulis jujur di README sebagai "memakai Firebase/pihak ketiga untuk membangunkan HP", dan ditanyakan ke panitia (A15.3 no. 6).
4. **Rahasia bersama:** `?k=<SMS_WEBHOOK_SECRET>` dibandingkan dengan `crypto.timingSafeEqual`; salah → jawab 200 tanpa proses + catat. Basic auth HP hanya di `.env`.

Parsing balasan: tidak peka huruf besar, toleran spasi dan tanda baca; terima `YA KQ7M`, `ya kq7m`, `YA`, `SUDAH KQ7M`. Kalau kode tidak ada dan nomor hanya punya satu kejadian aktif, pakai kejadian itu. Nomor harus cocok dengan Kontak terdaftar (normalisasi ke +62).

Tambahkan ke `.env.example`: `SMS_GATEWAY_URL=http://10.8.0.2:8080` (contoh alamat terowongan), dan simpan konfigurasi WireGuard **di luar repo**.

## B8. Aturan keras untuk semua agen dan manusia

**Agen BOLEH:**
- Menulis kode, tes, migrasi, data **sintetis**, dokumentasi di repo privat tim.
- Membuat data contoh JSON fiktif sesuai B5.
- Menjalankan `npm`, `npx prisma`, linter, tes, `npm audit`, `gitleaks` di mesin lokal.
- Mengusulkan perubahan kontrak di PR, dengan catatan "UBAH KONTRAK" di judul.

**Agen TIDAK BOLEH:**
1. Membaca, mencetak, menyalin, atau mengirim isi `.env`, token MAGMA, App ID, Secret Key, kunci VAPID, sandi gateway. Jangan tempel nilai-nilai itu ke prompt.
2. **(Revisi 12 Des, sesuai Peraturan 10.3 + Lampiran 2.4-2.5 + NDA, rincian Bagian U)** Menempelkan **App ID, Secret Key, token akses, atau isi `.env`** ke prompt, repo, chat, atau dokumen. **Boleh:** memberi agen dokumentasi API MAGMA yang dipublikasikan panitia (tautan Postman publik) beserta nama endpoint, parameter, dan bentuk respons yang tertulis di dokumentasi itu. **Hindari:** menempelkan respons data asli hasil panggilan API atau materi yang panitia tandai rahasia; pakai contoh fiktif atau bentuk dari dokumentasi.
3. Memanggil API MAGMA dari kode klien/peramban, atau memanggilnya di tes otomatis. Tes memakai mock.
4. Mengubah, meringkas, menerjemahkan, atau "merapikan" teks resmi PVMBG; membuat logika yang memetakan status gunung ke warna, skor, radius, zona, "aman", atau "bahaya".
5. Memakai warna hijau/kuning/oranye/merah untuk status tanda terima; memakai logo PVMBG/Badan Geologi/ESDM.
6. Menambah dependensi proprietary atau berlisensi tidak jelas (Firebase, Google Maps, Mapbox GL v2+, Fonnte, `react-leaflet`, SDK WhatsApp). Setiap dependensi baru: cek lisensi, tambahkan ke `docs/KOMPONEN.md`.
7. Menyimpan nomor HP warga, nama warga, GPS warga, atau NIK.
8. Membuat endpoint admin/unggah tanpa cek sesi dan peran di server.
9. Menurunkan interval polling di bawah jadwal A9.1 atau menambah login MAGMA di luar alur SAAT-01.
10. Menulis "AI-powered" atau klaim sejenis.
11. Commit langsung ke `main`, force-push, atau menulis ulang riwayat orang lain.
12. Mengerjakan fitur Sebaiknya/Bisa sebelum Wajib di bloknya selesai.

**Kalau ragu:** berhenti dan tulis pertanyaan di PR/grup. Jangan menebak aturan lomba.

## B9. Konvensi kode dan kerja

- Bahasa: UI bahasa Indonesia EYD sederhana untuk orang awam; nama variabel boleh Indonesia atau Inggris tapi **konsisten dengan kontrak B5**.
- TypeScript `strict`. ESLint + Prettier default Next.js.
- Semua route handler: `cekPeran()` → validasi Zod → logika → `catatAudit()` untuk perubahan → jawaban. Endpoint publik: batas laju per IP.
- Modul `src/lib/magma/**` diberi `import "server-only"`.
- Semua waktu disimpan UTC, ditampilkan WIB dengan zona ("10.01 WIB").
- Komponen `<Atribusi />` wajib di setiap layar yang memuat data MAGMA. **(Revisi 12 Des, keputusan Salf)** Tidak ada pita SIMULASI; saat `simulasi=true`, atribusi diawali "Replay data historis {tanggalAsliData}".
- Huruf minimal 16 px di HP, tombol utama tinggi ≥ 56 px, ikon + teks (bukan warna saja).
- Git: cabang `nama/T-xx-singkat` (mis. `salwa/T-12-naskah-toa`), PR kecil per tugas, judul `T-xx: ...`, minimal satu orang lain mengecek kriteria penerimaan sebelum merge. Pesan commit menyebut ID tugas.
- Setiap PR mengisi: tugas, kriteria penerimaan yang diuji (centang), tangkapan layar (untuk UI), dependensi baru + lisensi, asisten AI yang dipakai (untuk `docs/AI.md`).

## B10. Definisi selesai (berlaku untuk semua tugas)

1. Kriteria penerimaan fitur (A7) lulus saat diuji **orang lain**.
2. Tidak ada rahasia di diff (`gitleaks protect --staged` bersih).
3. Atribusi + label SIMULASI tampil di layar/pesan yang relevan.
4. Validasi masukan + cek peran ada (untuk route).
5. Dependensi baru tercatat di `docs/KOMPONEN.md`; penggunaan AI tercatat di `docs/AI.md`.
6. Dilaporkan di grup: selesai apa, macet di mana.

## B11. Template prompt untuk coding agent

Pakai template ini, lalu tempel prompt per tugas dari Bagian C, D, atau E.

```text
Kamu bekerja di repo CALDERA (Next.js + TypeScript, Prisma, Leaflet). Baca AGENTS.md dulu dan patuhi B8 (aturan keras) dan B9 (konvensi).
Tugas: <ID dan judul tugas>
Fitur dan kriteria penerimaan: <salin baris A7 yang relevan>
Kontrak API yang dipakai: <salin bagian B5 yang relevan>
Batas: jangan sentuh berkas di luar <daftar folder>. Jangan menambah dependensi tanpa menyebut lisensinya. Jangan memanggil API MAGMA; pakai mock di src/mocks/.
Hasil yang diminta: kode + tes singkat + langkah uji manual untuk orang lain + daftar berkas yang diubah.
Kalau ada yang ambigu, tanyakan dulu, jangan menebak.
```
---

# BAGIAN C. TUGAS BACKEND, SMS, KEAMANAN, DEPLOY (ACAN, ALIFIAN)

**Pemilik area:** Acan (server, klien API, kejadian, SMS, eskalasi, audit) dan Alifian (HP gateway, login, validasi, ruas, deploy, kirim).
**Jam Wajib:** Acan 17,5 + Alifian ±13,5 dari bagian ini (T-18 Alifian ada di Bagian E).
**Prinsip area ini:** front-end tidak boleh menunggu kalian. **T-01 dan T-02 adalah tugas paling mendesak di seluruh tim**: begitu data contoh JSON (B5) ada di `src/mocks/`, Salwa dan Gian bisa jalan sendiri.

## C1.1 Antarmuka dengan file lain

| Kalian butuh dari | Apa | Kapan |
|---|---|---|
| Bagian E (Gian) | `data/sintetis/dusun.csv`, `kontak.csv` (T-03); skenario simulasi `data/simulasi/*.json` (T-07); `data/gis/opsi_titik.csv` + GeoJSON (T-21) | Sab 12.00 / 15.00 / 19.00 |
| Bagian D (Salwa) | Layar yang memanggil endpoint kalian; laporan kalau kontrak tidak cocok | Sepanjang Sabtu |

| Kalian berikan ke | Apa | Kapan |
|---|---|---|
| Semua | Repo privat + kerangka (T-01), `src/mocks/*.json` (T-02) | Sab 09.00 |
| Bagian D (Salwa) | Endpoint `/api/kades/*`, `/api/warga/*`, `/api/dropping*` nyata | Gerbang A (kades), Sab 19.00 (warga, dropping) |
| Bagian E (Alifian T-18, Gian T-23) | `/api/peta-diam`, `/api/status`, `/api/opsi-titik`, `/api/ruas` | Sab 15.00-19.00 |
| Bagian E (Ridho T-35) | Bagian instalasi README, daftar komponen, hasil audit | Min 12.00 |

## C1.2 Urutan kerja dan jalur kritis

```
T-01 → T-02 ─────────────→ (Salwa, Gian mulai pakai mock)
T-01 → T-04 → T-05 → T-06 → T-07(server) → [Gerbang A 15.00]
T-01 → T-08 ───────────────→ T-09 → T-10 → T-20 → [Gerbang B 23.00]
T-01 → T-17 → T-22, T-27, T-28
T-01 → T-29 (VPS awal Sab pagi, final Min pagi)
Setelah Gerbang B: T-39, T-41, T-42, T-43 (Sebaiknya)
Min 12.00: T-36   Min 17.00: T-38
```

## C1.3 Rincian tugas

### T-01 Repo dan kerangka (Acan, 2 jam, Wajib, Sab 08.00)
- **Revisi 12 Des (kedua):** pemilik T-01 sekarang **Salwa**: Salwa membuat repo dan kerangka front-end + backend (termasuk worker kosong dan Prisma), lalu push. **Acan mulai setelah kerangka Salwa di-push**, lalu menyempurnakan dan melanjutkan backend (T-04 dst.). Prompt agen di bawah tetap dipakai, oleh Salwa.
- **Tambahan 12 Des:** repo GitHub privat **dibuat dan dikelola Salwa (T-00, Bagian R)**. Acan tidak membuat repo; Acan meng-clone repo dari Salwa, membuat cabang `acan/T-01-kerangka`, lalu membuka PR berisi kerangka kode di bawah ini.
- **Hasil:** repo GitHub **privat**, Next.js App Router + TS, Prisma, struktur B3, `worker/index.ts` yang bisa dijalankan (`npm run worker`), `.gitignore` (`.env*` kecuali `.env.example`), `.env.example` (B4), `AGENTS.md` (Bagian B), `CLAUDE.md`, `docs/KOMPONEN.md`, `docs/AI.md` kosong berjudul. Undang semua anggota.
- **Selesai kalau:** anggota lain bisa `git clone`, `npm i`, `npm run dev`, `npm run worker` tanpa galat dan tanpa `.env` asli.
- **Prompt agen:**
  ```text
  Buat kerangka repo CALDERA sesuai AGENTS.md B2-B4: Next.js App Router + TypeScript strict, Prisma (provider postgresql, siapkan juga komentar untuk sqlite), folder sesuai B3, skrip npm: dev, build, start, worker (tsx worker/index.ts), lint, test (vitest). worker/index.ts cukup loop kosong yang mencetak "tick" tiap 15 detik dan berhenti rapi saat SIGTERM. Buat .env.example persis daftar B4 dengan nilai kosong, .gitignore yang mengabaikan .env*, data/cache/, *.sqlite. Jangan menambah dependensi di luar B2. Sebutkan lisensi tiap dependensi di docs/KOMPONEN.md.
  ```

### T-02 Data contoh JSON (Acan, dibantu Salwa, 1 jam, Wajib, Sab 08.00)
- **Revisi 12 Des:** pemilik T-02 sekarang **Salwa** (dikerjakan bersama kerangka T-01 supaya front-end bisa langsung jalan); Acan meninjau bentuk kontraknya.
- **Hasil:** `src/mocks/<endpoint>.json` untuk setiap endpoint B5, plus `src/lib/schema/*.ts` (Zod) yang sama bentuknya. Disepakati di rapat 09.00.
- **Selesai kalau:** Salwa bisa merender halaman kepala dusun dan Kabar Warga hanya dari mock; skema Zod lulus terhadap semua mock (`npm test`).
- **Prompt agen:**
  ```text
  Dari AGENTS.md B5, buat berkas mock JSON di src/mocks/ untuk setiap endpoint (satu berkas per endpoint, gunakan semua contoh fiktif persis seperti B5, teks resmi tetap "<TEKS RESMI CONTOH, FIKTIF>"). Buat skema Zod di src/lib/schema/ yang sama bentuknya dan ekspor tipenya. Tambah tes vitest yang memvalidasi setiap mock dengan skemanya. Sediakan 12 dusun fiktif DSN01..DSN12 dengan campuran status BELUM_DIKIRIM/DITERIMA/DIUMUMKAN/DIAM untuk peta-diam.
  ```

### T-04 Klien API MAGMA (Acan, 3 jam, Wajib) → SAAT-01
- **Isi:** `src/lib/magma/client.ts` (server-only). Login `POST /api/login/stakeholder?app_id=...&secret_key=...` (**query param**, bukan body JSON; respons `{token, type, days_remaining, expired_at}`) dengan app_id + secret_key dari env, simpan token terenkripsi AES-256-GCM (`TOKEN_ENC_KEY`) di tabel `TokenMagma`. Saat start, pakai token tersimpan; login ulang **hanya** saat 401/403. Hormati `Retry-After` pada 429. `gagalBeruntun ≥ 3` → berhenti login, tandai di panel admin. Tidak pernah mencetak token.
- **Kriteria:** restart 2x dalam 10 menit tanpa login baru (cek log); token tidak muncul di log, repo, peramban.
- **Catatan NDA (revisi 12 Des):** agen **boleh** diberi dokumentasi Postman publik dari panitia supaya bentuk request/response tepat. Yang tidak boleh diberikan: App ID, Secret Key, token, `.env`. Respons asli dari server MAGMA tidak ditempel ke prompt atau di-commit; Acan mencocokkan dengan data asli secara manual di server.
- **Prompt agen:**
  ```text
  Tulis src/lib/magma/client.ts (import "server-only"). Fungsi: getToken() membaca TokenMagma dari DB dan mendekripsi (AES-256-GCM, kunci dari env TOKEN_ENC_KEY base64 32 byte); login() memanggil POST {MAGMA_BASE_URL}/api/login/stakeholder?app_id=...&secret_key=... (query param, nilai dari env) dan membaca field "token", menyimpan token terenkripsi, reset gagalBeruntun; magmaFetch(path, {penting:boolean}) memasang Bearer, cek rem kuota (quota.ts), kalau 401/403 login sekali lalu ulangi sekali, kalau 429 baca Retry-After dan lempar galat TERLALU_SERING dengan waktu tunggu. Setelah 3 login gagal beruntun, berhenti mencoba dan set flag yang bisa dibaca panel admin. Jangan pernah console.log token atau secret. Bentuk respons belum diketahui: kembalikan JSON mentah bertipe unknown. Tes vitest dengan fetch mock: restart tidak memicu login, 401 memicu tepat satu login, 3 gagal berhenti.
  ```

### T-05 Polling, cache, rem kuota (Acan, 2,5 jam, Wajib) → SAAT-02
- **Isi:** `worker/jadwal.ts` sesuai A9.1 (status-date 60 dtk, ven/latest 120 dtk, var 30 mnt, feed CAP 60 dtk; my-location sekali per dusun). `quota.ts`: hitung per menit dan per hari (reset 07.00 WIB), tolak > 50/menit, berhenti total ≥ 4.500/hari, di atas 80% hanya panggilan `penting`. `cache.ts`: simpan jawaban + `segarSampai` (2x interval). Panel `/admin` menampilkan jumlah hari ini.
- **Kriteria:** simulasi 24 jam (jam dipercepat di tes) < 3.000 panggilan bertoken, tidak pernah > 50/menit.
- **Prompt agen:**
  ```text
  Implementasikan worker/jadwal.ts dan src/lib/magma/quota.ts serta cache.ts. Jadwal: statusDate 60s, venLatest 120s, var 1800s, capFeed 60s (feed CAP tidak dihitung kuota v2 tetapi tetap dicatat). Kuota: maks QUOTA_MAX_PER_MIN per menit, QUOTA_MAX_PER_DAY per hari, reset harian pukul 07.00 Asia/Jakarta, di atas QUOTA_SOFT_STOP_PCT persen hanya panggilan penting=true. Cache menyimpan jawaban mentah, diambilPada, segarSampai = diambilPada + 2x interval. Sediakan fungsi bacaCache(endpoint) yang mengembalikan {data, atribusi:{segar}}. Tes dengan fake timers: 24 jam simulasi < 3000 panggilan, tidak pernah > 50 per menit. Halaman /admin (hanya R1) menampilkan pemakaian hari ini dan flag login berhenti.
  ```

### T-06 Pembentuk kejadian (Acan, 2 jam, Wajib) → SAAT-03
- **Isi:** `src/lib/magma/kejadian.ts`. Bandingkan cache baru vs lama. Perubahan status-date atau entri baru ven/CAP → satu `Kejadian` dengan `teksResmi` utuh (apa adanya), `sha256`, `kode` 4 huruf unik (tanpa huruf mirip O/0, I/1), `kunciAntiGanda` = hash(sumber + id/waktu sumber). Lini waktu awal.
- **Kriteria:** data sama tidak membentuk kejadian ganda; kejadian terbentuk ≤ 2 menit setelah perubahan.
- **Prompt agen:**
  ```text
  Tulis src/lib/magma/kejadian.ts: fungsi deteksiPerubahan(endpoint, lama, baru) dan buatKejadian({sumber, teksResmi, idSumber, waktuSumber, status}). teksResmi disimpan PERSIS seperti diterima (jangan trim isi, jangan ubah HTML; simpan juga salinan mentah). sha256 dari teksResmi UTF-8. kode = 4 karakter dari alfabet "ACDEFGHJKMNPQRTUVWXY". kunciAntiGanda unik di DB sehingga insert ganda gagal dengan aman. Tes: input sama dua kali menghasilkan satu kejadian; perubahan menghasilkan satu kejadian baru.
  ```

### T-07 (bagian server) Tombol putar simulasi (Acan bantu Gian)
- **Isi:** `POST /api/simulasi/putar` (R1, R2) membaca `data/simulasi/<id>.json` (dibuat Gian, format di Bagian E), membentuk Kejadian berstatus `SIMULASI` dengan `tanggalAsliData`, **tanpa** memanggil API MAGMA. Semua SMS/tampilan diawali `SIMULASI, BUKAN STATUS RESMI`.
- **Prompt agen:**
  ```text
  Buat route POST /api/simulasi/putar (cekPeran R1/R2, Zod {skenarioId}). Baca data/simulasi/{skenarioId}.json berformat {id, gunung, tanggalAsliData, sumber, teksResmi, catatanSumber}. Panggil buatKejadian dengan status SIMULASI. Jangan import modul magma/client. Catat audit. Kembalikan {kejadianId}.
  ```

### T-08 HP Android gateway (Alifian, 3 jam, Wajib, Sab 09.00)
- **Isi:** pasang SMS Gateway for Android (APK rilis GitHub capcom6) di HP Android tim. Pilih mode sesuai B7 (Local Server + WireGuard dulu). Uji kirim `POST /message`, daftarkan webhook `sms:received` ke `https://<domain>/api/sms/webhook?k=<rahasia>`. Tulis `src/lib/sms/gateway.ts` (kirim) dan dokumentasi pemasangan di `docs/SMS.md`.
- **Kriteria:** SMS keluar sampai ke HP tim; balasan sampai ke log server dalam < 10 detik; webhook dengan `k` salah ditolak. Uji juga teks resmi terpanjang dari simulasi: berapa bagian, sampai utuh atau tidak (catat untuk A15.1).
- **Prompt agen:**
  ```text
  Tulis src/lib/sms/gateway.ts: kirimSms(nomor: string[], teks: string) memanggil {SMS_GATEWAY_URL}/message dengan basic auth SMS_GATEWAY_USER/PASS dan body {"textMessage":{"text":teks},"phoneNumbers":nomor}. Normalisasi nomor ke format +62. Batasi 1 SMS per 2 detik per nomor (antrian sederhana). Jangan log nomor penuh (samarkan). Tulis juga route POST /api/sms/webhook yang memeriksa query k == SMS_WEBHOOK_SECRET (bandingkan dengan timingSafeEqual), menerima event sms:received sesuai contoh B5, dan selalu menjawab 200 {ok:true}. Teruskan payload ke fungsi prosesBalasan() (diisi T-09). Tambah batas laju per IP.
  ```

### T-09 Logika SMS (Acan, dibantu Alifian, 2,5 jam, Wajib, Sab 15.00) → SAAT-06
- **Isi:** `src/lib/sms/format.ts` (format A9.4, awalan SIMULASI/UJI), pengiriman ke kepala dusun + relawan sesuai `urutanKirim` (dusun di area CAP dulu, lalu label KRB), `parse.ts` (aturan B7), `prosesBalasan()` → `TandaTerima` (YA = DITERIMA, SUDAH = DIUMUMKAN; SUDAH juga mengisi DITERIMA kalau belum ada). Nomor tak dikenal → log `SMS_TIDAK_DIKENAL`.
- **Kriteria:** SMS sampai ≤ 60 detik setelah kejadian; YA/SUDAH dari nomor terdaftar tercatat; nomor lain diabaikan + dicatat; teks resmi di SMS tidak dipotong.
- **Prompt agen:**
  ```text
  Tulis src/lib/sms/format.ts: formatSmsKejadian({kode, teksResmi, waktuData, status, tautan}) sesuai format AGENTS/PRD A9.4, awalan "SIMULASI, BUKAN STATUS RESMI" bila status SIMULASI dan "UJI" bila EXERCISE/uji. Jangan memotong teksResmi. Tulis parse.ts: parseBalasan(teks) -> {jenis:'DITERIMA'|'DIUMUMKAN', kode?:string} | null, tidak peka huruf besar, toleran spasi dan tanda baca. Tulis prosesBalasan(payload): cocokkan nomor pengirim (normalisasi +62) ke Kontak, tentukan kejadian (dari kode, atau satu-satunya kejadian aktif kontak itu), simpan TandaTerima idempoten, tulis lini waktu; kalau tidak cocok catat SMS_TIDAK_DIKENAL tanpa nomor penuh. Tulis kirimKejadian(kejadianId, dusun?) yang mengurutkan dusun berdasarkan diAreaCap lalu urutanKirim dan mengirim ke kontak R4 dan R6. Tes untuk parse dan format.
  ```

### T-10 Eskalasi (Acan, 2 jam, Wajib) → SAAT-12
- **Isi:** di tick worker (15 dtk): dusun tanpa DIUMUMKAN/DITERIMA dari kepala dusun ≥ `ESKALASI_MENIT_CADANGAN` → SMS ke R5; ≥ `ESKALASI_MENIT_BPBD` → status `DIAM`, `perluDidatangi=true`. Tombol "Petugas dikirim" (R2) → `Eskalasi.petugasDikirim`. Semua tahap ke lini waktu. Eskalasi berhenti saat dusun menjawab.
- **Kriteria:** sesuai SAAT-12; tidak mengirim SMS cadangan dua kali.
- **Prompt agen:**
  ```text
  Tambahkan ke worker tick fungsi prosesEskalasi(sekarang). Untuk tiap kejadian aktif dan dusun: kalau belum ada TandaTerima dan umur kejadian >= ESKALASI_MENIT_CADANGAN dan belum ada Eskalasi tahap 2, kirim SMS ke kontak R5 lalu simpan Eskalasi tahap 2; kalau >= ESKALASI_MENIT_BPBD dan belum tahap 3, simpan tahap 3 dan tandai perluDidatangi. Idempoten (aman bila tick berjalan dua kali). Buat route POST /api/kejadian/:id/dusun/:kode/petugas-dikirim (R2) + audit. Tes dengan fake timers.
  ```

### T-11 (bagian server) Token undangan (Acan)
- **Isi:** `Undangan` (token acak 32 byte base64url, 7 hari), `GET /api/kades/:token`, `POST /api/kades/:token/tanda`, `POST /api/kades/:token/isian-manual` (validasi ≤ jumlahRumah). Token hanya membuka dusunnya; kedaluwarsa/dusun lain → 403.
- **Prompt agen:**
  ```text
  Buat util buatUndangan(kontakId) dan validasiToken(token) di src/lib/auth/undangan.ts (token crypto.randomBytes(32) base64url, simpan hanya sha256(token) di Undangan.tokenHash, bandingkan dengan timingSafeEqual, kedaluwarsa 7 hari). Buat route GET /api/kades/[token], POST /api/kades/[token]/tanda, POST /api/kades/[token]/isian-manual sesuai kontrak B5, dengan Zod, batas laju, dan audit. isian-manual menolak bukan bilangan bulat, negatif, atau > Dusun.jumlahRumah. Tes: token dusun lain dan token kedaluwarsa ditolak 403.
  ```

### T-17 Login dan hak akses (Alifian, 3 jam, Wajib, Sab 12.00) → SYS-01
- **Isi:** `/login`, `POST /api/auth/login|logout`, Argon2id, sesi cookie httpOnly/secure/sameSite=lax 8 jam (tabel sesi atau JWT bertanda tangan `SESSION_SECRET`), batas 5 percobaan/menit per IP+email, helper `cekPeran(req, ['R2'])`, middleware yang melindungi `/admin`, `/bpbd`, `/desa`, `/relawan`. Seed akun sintetis R1, R2, R3, R6.
- **Kriteria:** SYS-01; buka `/admin` tanpa login → diarahkan ke `/login`; panggil route R2 dengan akun R3 → 403.
- **Prompt agen:**
  ```text
  Implementasikan autentikasi dasbor: halaman /login, route POST /api/auth/login dan /logout, hash Argon2id (@node-rs/argon2), sesi 8 jam di cookie httpOnly secure sameSite=lax yang ditandatangani SESSION_SECRET, batas 5 percobaan per menit per IP+email (429 TERLALU_SERING). Helper cekPeran(request, peranDiizinkan[]) yang melempar 401/403 dengan format galat B5. Middleware Next.js melindungi /admin (R1), /bpbd (R1,R2), /desa (R1,R3), /relawan (R1,R2,R6). Seed 4 akun fiktif dengan sandi dari variabel seed lokal, bukan hardcode di repo. Tes untuk cekPeran.
  ```

### T-20 SMS uji (Alifian, 1,5 jam, Wajib, Sab 19.00) → PRA-04
- **Isi:** `POST /api/uji/sms` (R1, R3) kirim SMS berawalan `UJI` ke kepala dusun terpilih; balasan YA dalam 5 menit → `Kontak.lulusUji=true`; dasbor desa menampilkan lulus/belum lulus (tabel sederhana di `/desa`).
- **Prompt agen:**
  ```text
  Buat route POST /api/uji/sms (R1,R3) yang mengirim "UJI [CALDERA] Ini pesan uji. Balas YA {KODE} kalau sudah terima." ke kontak R4/R5 dusun terpilih dan membuat kejadian berstatus EXERCISE berlabel uji. Di prosesBalasan, balasan YA untuk kejadian uji dalam 5 menit mengisi Kontak.lulusUji=true. Halaman /desa menampilkan tabel dusun, nama kontak (fiktif), dan badge Lulus / Belum lulus (ikon + teks, tanpa warna merah/hijau).
  ```

### T-22 Status ruas jalan (Alifian, 2 jam, Wajib, Sab 19.00) → PASCA-01
- **Isi:** form di `/bpbd/ruas`: pilih ruas dari `data/gis/ruas.geojson` (klik di peta), status TUTUP/BUKA, **sumber dan waktu wajib**, catatan opsional. `POST /api/ruas` (R2), `GET /api/ruas` (R2, R3). Peta menampilkan ruas tutup dengan label sumber. Audit.
- **Prompt agen:**
  ```text
  Buat halaman /bpbd/ruas: peta Leaflet (komponen PetaLeaflet bersama, tanpa react-leaflet) memuat data/gis/ruas.geojson; klik ruas membuka form status (TUTUP/BUKA), sumber (wajib, 3-100 karakter), waktu (wajib, datetime-local, tidak di masa depan), catatan (opsional, maks 200). Route POST /api/ruas hanya R2, GET /api/ruas untuk R2 dan R3, Zod + audit. Ruas tutup digambar garis putus-putus abu tua dengan label "Ditutup menurut {sumber}, {waktu} WIB" dan badge SIMULASI. Jangan pernah menutup ruas otomatis dari data gunung.
  ```

### T-27 Log audit (Acan, 1 jam, Wajib) → SYS-02
- `src/lib/audit.ts` `catatAudit({siapa, tindakan, objek})`, dipanggil di semua route yang mengubah data. Halaman `/admin/log` (R1). Tanpa token, sandi, nomor penuh.

### T-28 Validasi dan batas laju (Alifian, 2 jam, Wajib) → SYS-04
- Audit semua route: Zod di setiap body/query/param; batas panjang string; angka dengan rentang; batas laju per IP untuk `/api/warga/*`, `/api/sms/webhook`, `/api/auth/login`, `/api/kades/*`. Unggahan (kalau T-42 jalan): jenis + ukuran.
- **Prompt agen:**
  ```text
  Periksa setiap berkas di src/app/api/**. Pastikan setiap route: (1) memanggil cekPeran atau validasi token sesuai tabel A9.3, (2) memvalidasi params, query, body dengan Zod (string ada max length, angka ada min/max), (3) endpoint publik dan webhook memakai rateLimit(ip, batas). Buat src/lib/rateLimit.ts (memori, jendela geser). Laporkan tabel route -> peran -> skema -> batas laju di docs/KEAMANAN.md. Jangan mengubah bentuk kontrak B5.
  ```

### T-29 Deploy HTTPS (Alifian, 3 jam, Wajib, Sab 09.00 awal + Min 08.00 final) → SYS-03
- VPS (Ubuntu), Node LTS, PostgreSQL, Caddy (HTTPS otomatis), dua unit systemd: `caldera-web` dan `caldera-worker` (`Restart=always`). `.env` hanya di server (chmod 600). Uji dari HP di jaringan lain. Sab pagi cukup "hello world" HTTPS supaya webhook SMS (T-08) bisa diuji.
- **Kriteria:** gembok valid; `sudo reboot` → web dan worker hidup lagi sendiri; token MAGMA tidak login ulang (cek log).

### T-36 Audit dan daftar komponen (Acan, dibantu Gian, 1,5 jam, Wajib, Min 12.00)
- `npm audit --omit=dev > docs/audit/npm-audit.txt`, `pip-audit -r notebooks/requirements.txt > docs/audit/pip-audit.txt`, `gitleaks detect --source . > docs/audit/gitleaks.txt` (riwayat penuh). `docs/KOMPONEN.md`: nama, versi, sumber, lisensi untuk semua dependensi runtime + OSM (ODbL) + API MAGMA + SMS Gateway for Android. Perbaiki temuan high/critical atau jelaskan.

### T-38 Kemas dan kirim (Alifian, dibantu Gian, 1 jam, Wajib, Min 17.00)
- Pastikan checklist A13 20/20 (Gian menandatangani), tautan repo privat (akses panitia), tautan demo HTTPS, video, README. Kirim lewat kanal panitia. Simpan bukti kirim (tangkapan layar) di grup.

### Sebaiknya (hanya setelah Gerbang B lulus)
- **T-39 Web Push (Alifian, 3 jam):** `web-push` + VAPID dari env, langganan dari halaman kepala dusun, notifikasi dengan dua tombol (aksi memanggil `/api/kades/:token/tanda` dengan kode sekali pakai). iPhone hanya kalau PWA dipasang ke layar utama.
- **T-41 Latihan + rapor (Acan, dibantu Salwa, 3 jam):** BPBD menjadwalkan latihan; semua pesan berawalan UJI; rapor waktu per dusun + perbandingan latihan sebelumnya.
- **T-42 Foto opsional (Acan, 2 jam):** JPG/PNG saja (cek magic bytes, bukan hanya ekstensi), ≤ 2 MB, buang EXIF (lokasi), simpan di luar `public/`, hanya terlihat R2. Pedoman "jangan memotret wajah" tampil di layar.
- **T-43 Persetujuan rencana (Acan, 1,5 jam):** saat BPBD memilih opsi titik, simpan salinan teks rilis MAGMA yang berlaku (utuh), sumber, waktu.

## C1.4 Checklist area ini sebelum Kunci fitur (Min 12.00)
- [ ] `grep -r "MAGMA_BASE_URL\|vsi.esdm" src/app src/components` hanya muncul di kode server
- [ ] Restart worker 2x → tidak ada login baru
- [ ] Panel admin menampilkan kuota hari ini < 3.000
- [ ] SMS nyata ke 2 HP tim, balasan YA dan SUDAH tercatat, eskalasi menit 3 dan 6 jalan
- [ ] Semua route punya Zod + cekPeran/token + batas laju (docs/KEAMANAN.md)
- [ ] `.env.example` lengkap, `gitleaks` bersih
- [ ] HTTPS valid dari HP jaringan lain, reboot aman
---

# BAGIAN D. TUGAS FRONT-END: LAYAR KEPALA DUSUN, WARGA, PASCA (SALWA)

**Pemilik area:** Salwa (semua layar R4/R5, R8, dan layar pasca untuk R2/R3/R4/R6). Ridho menyiapkan teks dan gambar panduan (T-19).
**Jam Wajib:** 19,5. **Mulai dari mock** (`src/mocks/`, T-02); jangan menunggu server. Ganti ke endpoint nyata dengan satu saklar `NEXT_PUBLIC_PAKAI_MOCK=1`.

## D1. Antarmuka dengan bagian lain

| Butuh dari | Apa | Kapan |
|---|---|---|
| Acan (Bagian C) | Mock JSON (T-02); endpoint `/api/kades/*` (Gerbang A), `/api/warga/*`, `/api/dropping*` | Sab 09.00 / 15.00 / 19.00 |
| Alifian (Bagian C) | Login dan `cekPeran` (T-17) untuk layar dropping | Sab 15.00 |
| Ridho (Bagian E) | Teks + gambar panduan 3 langkah (T-19) | Sab 19.00 |
| Gian (Bagian E) | Komponen `PetaLeaflet` bersama (dibuat Alifian di T-18) | Sab 19.00 |

| Memberi ke | Apa |
|---|---|
| Semua layar tim | `<Atribusi />`, `<BannerSimulasi />`, `<TombolBesar />` (T-16), dipakai juga di dasbor Alifian dan Gian |
| Ridho | Rekaman layar HP untuk video (Min siang) |

## D2. Prinsip desain (berlaku di semua layar)

- Pengguna: Pak Darmo 54 tahun, HP Android murah, sinyal putus-putus, takut salah pencet. **Satu layar = satu tindakan utama.**
- Huruf min 16 px (Naskah Toa min 24 pt ≈ 32 px), tombol utama tinggi ≥ 56 px, lebar penuh, jarak antar tombol ≥ 12 px.
- Ikon + teks, **tidak mengandalkan warna**. Warna tanda terima: abu `#9CA3AF`, biru muda `#60A5FA`, biru tua `#1E3A8A`, ungu `#7C3AED`. **Dilarang** hijau/kuning/oranye/merah untuk status.
- Teks resmi tampil **utuh** dalam kotak bertajuk "Teks resmi PVMBG (tidak diubah)". Jangan potong dengan "baca selengkapnya" di Naskah Toa; di layar lain boleh dilipat **asal tombol buka penuh terlihat dan default terbuka**.
- Tanpa logo PVMBG/Badan Geologi/ESDM. Tanpa kata "aman", "bahaya", "zona merah".
- Bahasa EYD sederhana, kalimat pendek, kata kerja di tombol ("Saya sudah terima").

## D3. Rincian tugas

### T-16 Komponen atribusi dan penanda data lama (1 jam, Wajib, Sab 09.30) → SAAT-04
- `<Atribusi atribusi={...} />`: "Sumber: MAGMA Indonesia, PVMBG · {waktuData WIB} · CALDERA bukan kanal peringatan resmi PVMBG". Kalau `segar=false`: badge "Data terakhir pukul {HH.MM} WIB, belum diperbarui" dan teks utama tidak boleh berlabel "terkini".
- `<BannerSimulasi />`: pita penuh di atas layar "SIMULASI, BUKAN STATUS RESMI · data asli tanggal {tanggalAsliData}" saat `simulasi=true`.
- **Kriteria:** SAAT-04 + A13 no. 12 dan 14 (matikan worker → label berubah).
- **Prompt agen:**
  ```text
  Buat src/components/Atribusi.tsx dan BannerSimulasi.tsx (React, TypeScript, Tailwind atau CSS modules sesuai repo). Props mengikuti objek atribusi di AGENTS.md B5. Format waktu Asia/Jakarta "10.01 WIB". Bila segar=false tampilkan badge "Data terakhir pukul HH.MM WIB, belum diperbarui". BannerSimulasi tampil bila simulasi=true dengan teks persis "SIMULASI, BUKAN STATUS RESMI" dan tanggal asli data. Tanpa warna hijau/kuning/oranye/merah, tanpa logo instansi. Tambah story/tes render sederhana.
  ```

### T-11 Halaman kepala dusun (3 jam, Wajib, Sab 09.30) → PRA-02
- Rute `/k/[token]`. Isi: nama dusun, `BannerSimulasi`, kotak teks resmi utuh, `Atribusi`, status saya (ikon centang), dua tombol besar **"Saya sudah terima"** dan **"Sudah saya umumkan"** (yang kedua aktif setelah yang pertama, atau langsung kalau sudah balas SUDAH via SMS), tautan ke Naskah Toa, Bagikan ke WhatsApp, Isian warga tanpa HP. Kalau tidak ada kejadian aktif: "Belum ada kabar baru. Simpan halaman ini di layar utama." + tombol panduan.
- Token salah/kedaluwarsa → layar "Tautan tidak berlaku. Hubungi admin desa." (tanpa detail teknis).
- Simpan kabar terakhir di cache service worker supaya terbuka di mode pesawat (bersama T-15).
- **Kriteria:** PRA-02; tombol mengubah data (`POST /api/kades/:token/tanda`) dan statusnya langsung terlihat; ini bagian dari **Gerbang A**.
- **Prompt agen:**
  ```text
  Buat halaman src/app/k/[token]/page.tsx (mobile first) yang memuat GET /api/kades/{token} (atau src/mocks/kades.json bila NEXT_PUBLIC_PAKAI_MOCK=1). Tampilkan BannerSimulasi, nama dusun, kotak "Teks resmi PVMBG (tidak diubah)" berisi teksResmi apa adanya (white-space: pre-wrap, jangan sanitasi dengan mengubah kata; bila berisi HTML render sebagai teks), Atribusi, lalu dua tombol besar "Saya sudah terima" dan "Sudah saya umumkan" yang memanggil POST /api/kades/{token}/tanda dan memperbarui status dengan ikon centang satu/dua. Tiga tautan: Naskah Toa, Bagikan ke WhatsApp, Warga tanpa HP. Status kosong dan token tidak berlaku sesuai teks di AGENTS/PRD. Huruf min 16px, tombol min 56px. Sertakan langkah uji manual.
  ```

### T-12 Naskah Toa (1,5 jam, Wajib, Sab 12.00) → SAAT-07
> Dihapus 12 Des. Jangan dikerjakan.
- Rute `/k/[token]/toa`. Latar putih, huruf hitam, min 32 px, `line-height` 1.5, tanpa gulir samping. Urutan: **pembuka** (dari API) → **teks resmi utuh** → **penutup**. Tombol "Perbesar huruf" (3 tingkat) dan "Layar jangan mati" (Wake Lock API kalau ada). Tombol bawah: "Sudah saya umumkan".
- **Kriteria:** SAAT-07; teks di layar = teks API (sha256 cocok, tampilkan 8 karakter pertama kecil di bawah sebagai "kode keutuhan").
- **Prompt agen:**
  ```text
  Buat src/app/k/[token]/toa/page.tsx: tampilan baca-keras untuk toa masjid. Data dari endpoint kades (naskahToa.pembuka, teksResmi, naskahToa.penutup). Font min 32px, tanpa overflow horizontal (word-break), tombol Perbesar huruf (3 tingkat, simpan di localStorage), tombol Layar jangan mati memakai navigator.wakeLock bila tersedia. Hitung SHA-256 teksResmi di klien (crypto.subtle) dan tampilkan 8 karakter pertama sebagai "kode keutuhan", beri tanda centang bila sama dengan sha256 dari server. Jangan menambah kalimat sendiri di luar pembuka/penutup dari server.
  ```

### T-13 Bagikan ke WhatsApp (1,5 jam, Wajib, Sab 12.00) → SAAT-08
- Tombol membuka `https://wa.me/?text=<encodeURIComponent(teksBagikanWa)>`. Di HP yang mendukung, tawarkan juga `navigator.share`. Teks berisi awalan SIMULASI bila perlu, teks resmi utuh, atribusi, tautan Kabar Warga bertoken dusun. **Tidak ada panggilan server ke layanan WhatsApp.**
- Pratinjau teks sebelum membuka WhatsApp ("Ini yang akan dikirim ke grup").
- **Kriteria:** SAAT-08. Cek panjang URL: kalau > ±2.000 karakter, pakai `navigator.share` atau tombol "Salin teks" + buka WhatsApp kosong (jangan potong teks resmi).
- **Prompt agen:**
  ```text
  Buat komponen TombolBagikanWa({teks}) : tampilkan pratinjau teks lengkap, tombol utama "Bagikan ke grup WhatsApp" yang membuka https://wa.me/?text=encodeURIComponent(teks) di tab baru; bila navigator.share tersedia tawarkan "Bagikan lewat aplikasi lain". Bila URL lebih dari 2000 karakter, jangan potong teks: tampilkan tombol "Salin teks" (navigator.clipboard) lalu "Buka WhatsApp". Jangan memanggil API WhatsApp atau SDK apa pun.
  ```

### T-14 Isian warga tanpa HP (1,5 jam, Wajib, Sab 12.00) → SAAT-10
- Rute `/k/[token]/isian`. Satu kolom angka besar dengan tombol − / +, maks = jumlah rumah dusun, teks bantu "Jumlah rumah yang sudah Bapak/Ibu beri tahu langsung (tanpa HP)". Simpan → tampil waktu tersimpan. Validasi di klien **dan** server.
- **Prompt agen:**
  ```text
  Buat src/app/k/[token]/isian/page.tsx: input angka besar (inputmode numeric) dengan tombol minus/plus, nilai 0..jumlahRumah, kirim POST /api/kades/{token}/isian-manual {kejadianId, jumlahRumah}. Tampilkan galat dari server (format B5) dengan bahasa sederhana. Setelah sukses tampilkan "Tersimpan pukul HH.MM WIB". Jangan meminta nama warga.
  ```

### T-15 Kabar Warga PWA (4 jam, Wajib, Sab 15.00) → SAAT-09
- Rute `/w/[kodeDusun]`. Layar pertama (sekali saja): penjelasan data "Halaman ini tidak meminta nama, nomor HP, atau lokasi Anda. Kami hanya menghitung berapa HP yang sudah membaca."
- Isi: `BannerSimulasi`, teks resmi utuh, `Atribusi`, tombol **"Saya sudah baca"**, setelah itu **"Saya sudah di titik kumpul"**, daftar "Titik kumpul yang ditetapkan BPBD" (peta kecil opsional + daftar teks), bagian Titik Ambil (T-26).
- Token perangkat: UUID acak di `localStorage`, dikirim di header `X-Token-Perangkat`. Satu tekan per perangkat per kejadian (tombol berubah jadi "Terima kasih, sudah tercatat").
- PWA: `manifest.webmanifest` (nama CALDERA, ikon netral, `display: standalone`), `public/sw.js` cache-first untuk shell + stale-while-revalidate untuk `/api/warga/*`; kabar terakhir terbuka di mode pesawat dengan "Disimpan pukul ...".
- **Kriteria:** SAAT-09 (angka naik di dasbor ≤ 10 detik, sekali per perangkat, luring jalan), halaman < 3 detik di 3G (tanpa pustaka berat; jangan muat Leaflet di atas lipatan).
- **Prompt agen:**
  ```text
  Buat src/app/w/[kodeDusun]/page.tsx (publik, tanpa login) dan PWA: public/manifest.webmanifest, public/sw.js (cache-first app shell, stale-while-revalidate untuk /api/warga/*, simpan respons terakhir dan tampilkan "Disimpan pukul HH.MM WIB" saat luring). Layar privasi sekali tampil. Tombol "Saya sudah baca" dan "Saya sudah di titik kumpul" memanggil POST /api/warga/{kode}/baca dengan header X-Token-Perangkat (UUID v4 di localStorage) dan idempoten di klien. Daftar titik kumpul dengan teks "Titik kumpul yang ditetapkan BPBD". Jangan pakai kata "aman". Ukuran JS halaman sekecil mungkin; Leaflet hanya dimuat dinamis bila pengguna membuka peta. Uji: Lighthouse mobile, mode pesawat.
  ```

### T-19 Panduan cara pakai 3 langkah (1,5 jam, Wajib, Min 08.00; konten Ridho) → PRA-03
- Muncul otomatis pertama kali di `/k/[token]` dan `/w/[kodeDusun]`, bisa dibuka lagi dari menu "Cara pakai". Kepala dusun: (1) Terima SMS atau notifikasi, (2) Balas YA atau tekan tombol, lalu umumkan dan balas SUDAH, (3) Bagikan ke grup WhatsApp. Warga: (1) Buka tautan dari grup, (2) Baca teks resmi lalu tekan Saya sudah baca, (3) Lihat titik kumpul dan titik ambil. Plus cara "Tambahkan ke layar utama" (Android dan iPhone).
- Gambar di `public/panduan/` (ilustrasi sederhana/tangkapan layar dengan data fiktif).
- **Prompt agen:**
  ```text
  Buat komponen PanduanTigaLangkah({peran:'kades'|'warga'}) berupa carousel 3 kartu (gambar dari public/panduan/, judul, satu kalimat), tombol Lanjut/Kembali/Selesai besar, status "sudah dilihat" di localStorage, dan bisa dibuka lagi dari menu. Teks diambil dari src/content/panduan.ts (diisi Ridho). Tambahkan kartu bonus "Tambahkan ke layar utama" untuk Android Chrome dan iPhone Safari.
  ```

### T-24 Geotag dropping (2 jam, Wajib, Sab 19.00) → PASCA-04
- Rute `/relawan/dropping` (R2, R6, login). Tombol "Ambil lokasi saya" (`navigator.geolocation`, akurasi ditampilkan); kalau ditolak → pilih titik di peta. Isi bantuan per kategori: daftar kategori bergambar ikon (Pangan, Air bersih, Obat dan kesehatan, Selimut dan pakaian, Terpal dan tenda, Masker, Perlengkapan kebersihan, Lainnya); centang kategori lalu isi jumlah paket (1-10.000) dengan tombol −/+, total otomatis; dusun tujuan (pilihan). Simpan → `POST /api/dropping`. Tidak ada kolom nama warga.
- **Prompt agen:**
  ```text
  Buat src/app/relawan/dropping/page.tsx (dilindungi login R2/R6). Tombol "Ambil lokasi saya" memakai navigator.geolocation (tampilkan akurasi meter); bila ditolak/gagal tampilkan peta (komponen PetaLeaflet) untuk memilih titik dan set sumberLokasi=PETA. Daftar kategori bantuan (kode di PRD A7.4: PANGAN, AIR_BERSIH, OBAT_KESEHATAN, SELIMUT_PAKAIAN, TERPAL_TENDA, MASKER, KEBERSIHAN, LAINNYA) sebagai kartu besar berikon yang bisa dicentang, masing-masing dengan input jumlah paket 1..10000 dan tombol minus/plus; LAINNYA memunculkan kolom keterangan maks 50 karakter; tampilkan total paket. Pilihan dusun tujuan dari daftar dusun. POST /api/dropping dengan array isi sesuai B5, tampilkan galat dengan bahasa sederhana. Badge SIMULASI di atas.
  ```

### T-25 Konfirmasi bantuan tiba + jadwal ambil (2 jam, Wajib) → PASCA-05
- Di `/k/[token]` (R4) dan `/desa` (R3): kartu "Bantuan menunggu konfirmasi" → tombol **"Bantuan sudah tiba"** + isian jadwal ambil (hari, jam mulai-selesai) → setelah tersimpan baru muncul tombol Bagikan ke WhatsApp berisi "Titik ambil yang dikonfirmasi petugas desa: {nama}, {jadwal}. {tautan Kabar Warga}".
- **Kriteria:** sebelum konfirmasi, titik **tidak** terlihat di Kabar Warga.

### T-26 Titik Ambil dan Jadwal di Kabar Warga (1,5 jam, Wajib) → PASCA-06
- Bagian di `/w/[kodeDusun]`: daftar titik dengan tulisan "Titik ambil yang dikonfirmasi petugas desa", jadwal, "Dikonfirmasi pukul {HH.MM} WIB", **jenis bantuan yang tersedia** sebagai ikon + label (mis. Pangan · Air bersih · Masker), tombol "Buka di peta" (OSM, bukan Google Maps; boleh tautan `geo:` lat,lng).
- **Prompt agen (T-25 + T-26):**
  ```text
  Tambahkan ke halaman kepala dusun dan /desa kartu dropping yang belum dikonfirmasi: tombol "Bantuan sudah tiba" + form jadwal ambil (tanggal, jam mulai, jam selesai) -> POST konfirmasi sesuai B5; setelah sukses tampilkan TombolBagikanWa dengan teks dari server. Di /w/[kodeDusun] tampilkan bagian "Titik Ambil dan Jadwal" yang hanya berisi titikAmbil dari API (sudah dikonfirmasi), dengan teks "Titik ambil yang dikonfirmasi petugas desa", jadwal, jam konfirmasi, dan tautan geo:lat,lng serta tautan openstreetmap.org. Jangan memakai Google Maps atau kata "aman".
  ```

## D4. Teks UI baku (salin persis)

| Tempat | Teks |
|---|---|
| Kotak teks resmi | Teks resmi PVMBG (tidak diubah) |
| Atribusi | Sumber: MAGMA Indonesia, PVMBG · {waktu} WIB · CALDERA bukan kanal peringatan resmi PVMBG |
| Data lama | Data terakhir pukul {HH.MM} WIB, belum diperbarui |
| Simulasi | SIMULASI, BUKAN STATUS RESMI |
| Tombol R4 | Saya sudah terima · Sudah saya umumkan · Bagikan ke grup WhatsApp · Warga tanpa HP |
| Tombol R8 | Saya sudah baca · Saya sudah di titik kumpul |
| Titik kumpul | Titik kumpul yang ditetapkan BPBD |
| Titik ambil | Titik ambil yang dikonfirmasi petugas desa |
| Legenda Peta Diam | Warna ini status tanda terima, bukan status gunung |
| Privasi warga | Halaman ini tidak meminta nama, nomor HP, atau lokasi Anda. Kami hanya menghitung berapa HP yang sudah membaca. |
| Token tidak berlaku | Tautan tidak berlaku. Hubungi admin desa. |

## D5. Checklist area ini sebelum Kunci fitur
- [ ] Semua layar ber-data MAGMA punya `Atribusi` (+ `BannerSimulasi` saat simulasi)
- [ ] wa.me membuka teks utuh; tidak ada pemanggilan API WhatsApp
- [ ] Kabar Warga terbuka di mode pesawat; tekan dua kali tetap dihitung sekali
- [ ] Titik ambil hanya muncul setelah konfirmasi
- [ ] Tidak ada hijau/kuning/oranye/merah untuk status, tidak ada logo instansi, tidak ada kata "aman"
- [ ] Diuji di HP Android murah + satu HP lain (Min siang)
---

# BAGIAN E. TUGAS GIS, DASBOR BPBD, UJI, KEPATUHAN, DOKUMENTASI, VIDEO (GIAN, RIDHO, ALIFIAN T-18)

**Pemilik area:** Gian (data dusun, simulasi, Colab, layar 3 opsi, uji E2E, kepatuhan; koordinator), Ridho (panitia, riset, panduan, README, video), Alifian (T-18 Peta Diam + panel status).
**Jam Wajib:** Gian 18, Ridho 12,5, Alifian 4 (T-18).

## E1. Antarmuka dengan bagian lain

| Butuh dari | Apa | Kapan |
|---|---|---|
| Acan (C) | Kerangka repo, mock (T-01/T-02); `/api/peta-diam`, `/api/status` (T-06); `/api/opsi-titik` membaca CSV kalian | Sab 09.00 / 15.00 / 19.00 |
| Salwa (D) | Komponen `Atribusi`, `BannerSimulasi` (T-16); layar untuk direkam | Sab 10.00 / Min siang |

| Memberi ke | Apa | Kapan |
|---|---|---|
| Acan (C) | `data/sintetis/dusun.csv`, `kontak.csv` (T-03) | Sab 12.00 |
| Acan (C) | `data/simulasi/semeru-2025-11-19.json` (T-07) | Sab 13.00 |
| Acan, Alifian (C) | `data/gis/*.geojson`, `opsi_titik.csv` (T-21) | Sab 19.00 |
| Salwa (D) | Teks + gambar panduan `src/content/panduan.ts`, `public/panduan/` (T-19) | Sab 19.00 |
| Semua | Hasil uji E2E (T-30), keputusan gerbang | Sab 15.00, 23.00, Min 12.00 |

## E2. Rincian tugas

### T-03 Data 12 dusun sintetis Semeru + impor CSV (Gian, dibantu Acan, 3 jam, Wajib) → PRA-01
**Format `data/sintetis/dusun.csv`:**
```csv
kode,nama,lat,lng,jumlah_rumah,desa_id,urutan_kirim,di_area_cap
DSN01,Dusun Contoh Satu,-8.1600,112.9200,84,DS01,1,true
```
- 12 baris, nama **fiktif** (jangan nama dusun asli), koordinat diambil dari permukiman OSM di koridor demo supaya cocok dengan T-21, jumlah rumah wajar (30-200). `di_area_cap` diisi dari skenario simulasi, bukan tafsiran tim. `label_krb` diisi server dari my-location (sekali), bukan oleh kalian.

**Format `data/sintetis/kontak.csv`:**
```csv
dusun_kode,peran,nama,nomor,urutan
DSN01,R4,Pak Darmo (fiktif),+62812XXXXXXX,1
DSN01,R5,Mas Yudi (fiktif),+62813XXXXXXX,2
```
- Nomor **hanya HP anggota tim** (2-4 nomor dipakai bergantian), sisanya nomor dummy yang tidak bisa dikirimi (gunakan awalan `+620000` dan tandai `aktif=false` agar server tidak mengirim). `kontak.csv` berisi nomor nyata tim → **jangan commit**; commit `kontak.contoh.csv`, simpan versi asli di `.env`-like folder yang di-ignore (`data/privat/`).
- Impor: `npm run seed` atau tombol impor di `/desa` (R3). Baris tidak valid ditolak dengan nomor barisnya.
- **Prompt agen:**
  ```text
  Buat prisma/seed.ts dan route POST /api/desa/impor (R1,R3) yang membaca CSV dusun dan kontak dengan format di PRD E2 T-03, memvalidasi tiap baris dengan Zod (lat -9..-7, lng 112..114 untuk koridor demo, jumlah_rumah 1..2000, peran R4/R5/R6), dan mengembalikan daftar galat {baris, kolom, pesan} tanpa menyimpan apa pun bila ada galat. Data kontak dibaca dari data/privat/kontak.csv (di-ignore git) dengan cadangan data/sintetis/kontak.contoh.csv.
  ```

### T-07 Skenario Mode Simulasi (Gian, 3 jam, Wajib) → SAAT-05
- Buat `data/simulasi/semeru-2025-11-19.json`:
  ```json
  { "id": "semeru-2025-11-19", "gunung": "Semeru", "tanggalAsliData": "2025-11-19",
    "sumber": "status-date", "teksResmi": "<SALIN TEKS HISTORIS BERTANGGAL ASLI DARI SUMBER PUBLIK>",
    "catatanSumber": "nama sumber publik + tautan + tanggal akses", "diAreaCap": ["DSN01","DSN02","DSN05"] }
  ```
- **Aturan NDA:** pakai teks historis dari **sumber publik** (siaran pers/laporan publik yang bisa ditautkan), bukan respons API yang didapat setelah NDA. Kalau ragu, pakai teks rekaan berlabel `CONTOH FIKTIF` dan tulis jujur di README. Teks disalin **apa adanya**.
- Tambah skenario kedua untuk uji (`uji-latihan.json`, status EXERCISE).

### T-18 Dasbor BPBD: Peta Diam + panel status (Alifian, dibantu Gian, 4 jam, Wajib) → SAAT-11, SAAT-13
- Rute `/bpbd` (R1, R2). Kiri: peta Leaflet (komponen `PetaLeaflet` client-only, dimuat dinamis, ubin OSM dengan atribusi "© OpenStreetMap contributors"). Titik dusun berwarna status (B5) + **ikon** (✓, ✓✓, !, ○) + label nama. Legenda selalu tampil: "Warna ini status tanda terima, bukan status gunung". Kanan: panel status resmi (`/api/status`, teks utuh + `Atribusi`), daftar "Perlu ditelepon atau didatangi" (dusun DIAM) dengan tombol **"Petugas dikirim"**, ringkasan metrik A11 (waktu sejak kejadian, x/12 menjawab, x/12 mengumumkan, perkiraan jangkauan warga).
- Pembaruan: polling `/api/peta-diam/:id` tiap 5 detik (cukup untuk syarat ≤ 10 detik; tanpa websocket).
- Tombol admin "Putar simulasi" (R1, R2) memanggil `/api/simulasi/putar`.
- **Prompt agen:**
  ```text
  Buat src/components/PetaLeaflet.tsx (client component, import leaflet secara dinamis, TANPA react-leaflet) yang menerima GeoJSON dan fungsi gaya, serta halaman src/app/bpbd/page.tsx. Titik dusun digambar sebagai L.divIcon lingkaran dengan warna: BELUM_DIKIRIM #9CA3AF ikon "○", DITERIMA #60A5FA "✓", DIUMUMKAN #1E3A8A "✓✓", DIAM #7C3AED "!". Legenda tetap: "Warna ini status tanda terima, bukan status gunung". Panel kanan: status resmi dari GET /api/status (teks apa adanya + komponen Atribusi), daftar dusun perluDidatangi dengan tombol "Petugas dikirim", metrik (x/12 menjawab, x/12 mengumumkan, menit sejak kejadian). Polling peta-diam tiap 5 detik, berhenti saat tab tersembunyi. Tidak boleh ada hijau/kuning/oranye/merah, tidak ada logo instansi.
  ```

### T-21 Notebook Colab jaringan jalan (Gian, dibantu Ridho, 5 jam, Wajib) → PASCA-02
Langkah:
1. Tentukan **1 koridor** demo di Lumajang (sekitar lereng Semeru) berisi 12 dusun T-03. Batas = poligon kecil (bbox) supaya unduhan OSM ringan.
2. `ox.graph_from_polygon(poligon, network_type="drive")` (atau `"all"` kalau jalan desa banyak tercatat sebagai track/path; cek di QGIS).
3. Permukiman: titik dusun T-03 + (opsional) centroid bangunan OSM (`ox.features_from_polygon(poligon, tags={"building": True})`) dikelompokkan per dusun. Bobot = jumlah rumah sintetis.
4. **Kandidat titik distribusi:** 6-10 titik di simpul jalan dekat fasilitas umum OSM (`amenity` = school, place_of_worship, community_centre). Ditulis sebagai "kandidat titik", bukan "titik aman".
5. **2 skenario penutupan** (sintetis, berlabel SIMULASI): S1 = satu ruas jembatan/jalan utama koridor ditutup; S2 = S1 + satu ruas lagi. Hapus edge dari graf.
6. Untuk tiap skenario: jarak jalan terpendek (Dijkstra, `nx.multi_source_dijkstra_path_length` dengan weight `length`) dari tiap permukiman ke titik terdekat. **Terlayani** kalau ≤ 1.200 m (ideal 400-1.200 m), **toleransi** ≤ 2.000 m, di atasnya **belum terlayani**.
7. **3 opsi penempatan** dengan total paket sama (mis. 600 paket): A = 2 titik di pusat koridor, B = 3 titik tersebar, C = B + 1 titik cadangan di seberang ruas yang ditutup. Bagi paket ke titik sebanding jumlah rumah yang terlayani. Hitung `warga_belum_terlayani` dan `kekurangan_paket` per permukiman (1 paket bantuan gabungan per rumah sebagai asumsi tertulis; jenis isi paket tidak memengaruhi jarak jangkau).
8. Ekspor ke `data/gis/`: `koridor.geojson`, `ruas.geojson` (dengan `osm_id`), `permukiman.geojson`, `kandidat_titik.geojson`, `skenario_S1.geojson`, `skenario_S2.geojson`, `opsi_titik.csv`:
   ```csv
   skenario,opsi,titik_id,lat,lng,paket,warga_terlayani,warga_belum_terlayani,permukiman,kurang_paket
   S1,A,T1,-8.2000,112.9000,300,1820,410,P07,35
   ```
9. Simpan `notebooks/pasca_jaringan_jalan.ipynb` + `notebooks/requirements.txt` (versi dipatok, untuk `pip-audit`). Atribusi "© OpenStreetMap contributors, ODbL" di README dan layar.
10. Tulis sumber angka 400-1.200 m / 2 km di README (A15.1). Kalau tidak ada sumber, sebut "asumsi tim dari notulen kickoff".
- **Prompt agen (Colab):**
  ```text
  Tulis notebook Python (OSMnx, NetworkX, GeoPandas, Shapely) yang: (1) mengunduh graf jalan OSM untuk poligon koridor dari koridor.geojson, (2) membaca data/sintetis/dusun.csv sebagai permukiman berbobot jumlah_rumah, (3) memilih 6-10 kandidat titik dari simpul terdekat ke amenity school/place_of_worship/community_centre, (4) membuat skenario S1 dan S2 dengan menghapus edge berdasarkan daftar osm_id yang saya isi manual, (5) menghitung jarak jalan terpendek tiap permukiman ke titik terdekat dengan multi_source_dijkstra_path_length (weight=length), klasifikasi terlayani <=1200 m, toleransi <=2000 m, sisanya belum terlayani, (6) membandingkan 3 opsi penempatan dengan total paket sama dan menghitung kekurangan paket per permukiman (1 paket per rumah), (7) mengekspor GeoJSON dan opsi_titik.csv dengan kolom persis seperti PRD E2 T-21. Jangan memakai data gunung untuk menutup jalan; daftar ruas tutup diisi manual dan diberi label SIMULASI. Patok versi paket di requirements.txt.
  ```

### T-23 Layar perbandingan 3 opsi (Gian, dibantu Alifian, 2,5 jam, Wajib) → PASCA-03
- Rute `/bpbd/opsi`. Pilih skenario (S1/S2) → tiga kolom/kartu A, B, C dengan: peta kecil (titik + ruas tutup), total paket (sama), warga terlayani, **warga belum terlayani** (angka besar), tabel kekurangan paket per permukiman. Label **SIMULASI** di atas. Tombol "Pilih opsi ini" (memicu T-43 kalau dikerjakan; kalau tidak, cukup simpan pilihan + audit).
- Kata yang dipakai: "kandidat titik distribusi", "warga belum terlayani", "kekurangan paket". **Dilarang**: "aman", "zona", "radius bahaya".
- **Prompt agen:**
  ```text
  Buat src/app/bpbd/opsi/page.tsx (R1,R2): dropdown skenario S1/S2, ambil GET /api/opsi-titik?skenario=..., tampilkan tiga kartu opsi berdampingan (stack di HP) berisi peta kecil PetaLeaflet (kandidat titik + ruas tutup dari data/gis), total paket, warga terlayani, warga belum terlayani (angka besar), dan tabel kekurangan paket per permukiman. Badge SIMULASI dan atribusi OSM. Tombol "Pilih opsi ini" -> POST /api/opsi-titik/pilih + audit. Jangan pakai kata aman/zona/radius.
  ```

### T-30 Uji ujung ke ujung (Gian, semua membantu, 3 jam, Wajib, Min 08.00)
- Jalankan cerita demo A6 di server HTTPS dengan 2 HP nyata. Untuk tiap fitur Wajib (A7) isi tabel: ID, kriteria, lulus/gagal, penguji (bukan pembuat), catatan, tautan isu. Simpan di `docs/UJI.md`.
- Uji tambahan wajib: mode pesawat (Kabar Warga, halaman kepala dusun), token dusun lain, SMS dari nomor tak terdaftar, matikan worker → label data lama, restart server → tanpa login baru, akun R3 memanggil route R2 → 403.

### T-31 Pertanyaan ke panitia (Ridho, 0,5 jam, Wajib, Sab 09.00)
- Kirim 6 pertanyaan A15.3 lewat kanal resmi panitia. Catat jawaban + waktu + siapa yang menjawab di tab PRD Final dan di `docs/KEPUTUSAN.md`. Kabari Gian kalau jawaban mengubah lingkup (mis. wa.me dilarang → sembunyikan tombol, SMS + Kabar Warga tetap).

### T-32 Riset pesaing dan selling point (Ridho, 2 jam, Wajib)
- Satu halaman: apa yang sudah ada di MAGMA versi Okt 2026 (Geohazard Location Awareness, CCTV, seismogram, CAP, API untuk BPBD) dan di pasar (InaRISK, PetaBencana.id, dll.), lalu **pembeda CALDERA**: tanda terima dua tingkat (dusun + rumah) + eskalasi + logistik yang tersambung ke rilis MAGMA. Jangan jadikan fitur MAGMA yang sudah ada sebagai pembeda.

### T-33 Naskah video + storyboard (Ridho, dibantu Salwa, 2 jam, Wajib)
Durasi target 3-4 menit (cek batas panitia). Storyboard:

| Detik | Adegan | Layar | Narasi inti |
|---|---|---|---|
| 0-20 | Masalah | Foto/teks publik Semeru 2021 (tanpa logo instansi) | "Peringatan dikirim, tapi siapa yang tahu peringatan itu sampai?" |
| 20-50 | Pra | HP Pak Darmo: undangan, panduan, SMS uji, balas YA | "Sebelum erupsi, setiap kepala dusun berlatih memakai CALDERA." |
| 50-140 | Saat | Admin putar SIMULASI → SMS masuk → YA → Naskah Toa → Bagikan WA → SUDAH → Peta Diam berubah → dusun tetangga diam → cadangan → ungu → Petugas dikirim → Yoga Saya sudah baca | "Teks resmi PVMBG sampai utuh. Yang diam langsung terlihat." |
| 140-200 | Pasca | Ruas tutup + sumber → 3 opsi → dropping → Bantuan tiba → Titik ambil di HP Yoga | "Bantuan diarahkan ke titik yang masih bisa dijangkau." |
| 200-230 | Kepatuhan + penutup | Atribusi, label SIMULASI, open source, roadmap | "CALDERA bukan kanal peringatan resmi. Ia memastikan kabar resmi sampai." |

Label **SIMULASI** harus terlihat di setiap adegan saat bencana. Tidak ada logo PVMBG/Badan Geologi/ESDM. Tidak ada klaim "AI-powered".

### T-34 Rekam dan sunting video (Ridho, dibantu Salwa, 5 jam, Wajib, Min 08.00)
- Rekam layar HP (perekam bawaan Android) + laptop (OBS Studio, GPL). Sunting dengan aplikasi open source (Shotcut atau Kdenlive) atau aplikasi bawaan. Video **privat** (unlisted tidak cukup kalau NDA mensyaratkan; pakai tautan yang hanya bisa dibuka panitia). Data di layar harus sintetis; sembunyikan nomor HP tim.

### T-35 README (Ridho, dibantu Acan dan Gian, 3 jam, Wajib)
Kerangka wajib (A13 no. 3, 5, 6, 16): lihat **Bagian G1**.

### T-37 Cek kepatuhan (Gian, 1,5 jam, Wajib, Min 12.00)
Periksa dan isi `docs/KEPATUHAN.md`:
- [ ] Atribusi lengkap di setiap layar dan SMS (sumber, waktu + zona, bukan kanal resmi)
- [ ] Teks resmi utuh (bandingkan SHA-256 HP vs API untuk 3 kejadian)
- [ ] `grep -ri "aman\|bahaya\|zona merah\|ai-powered" src/ README.md` hanya muncul di konteks yang diizinkan (mis. teks resmi)
- [ ] Warna status bukan hijau/kuning/oranye/merah
- [ ] Tidak ada logo instansi di layar dan video
- [ ] NDA: tidak ada respons asli di `data/`, `src/mocks/`, tes, atau video; repo dan video privat; daftar tempat data PVMBG disimpan ada di README
- [ ] Status dan tingkat aktivitas di panel sama dengan MAGMA saat dicek manual
- [ ] Daftar komponen cocok dengan `package.json` dan `requirements.txt`; tidak ada Firebase/Fonnte/Google Maps

### Sebaiknya / Bisa
- **T-40 Layer KRB WMS lewat server (Gian, dibantu Alifian, 2 jam, setelah Gerbang B + nama layer dari panitia):** route `/api/wms` (server-only, cache) yang meneruskan permintaan tile WMS ke endpoint WMS proxy MAGMA dengan token; Leaflet `L.tileLayer.wms` menunjuk ke route kita, bukan ke MAGMA langsung. Bisa dinyalakan/dimatikan, dengan atribusi. Kalau nama layer tidak ada: tampilkan label KRB dari my-location per dusun di popup.
- **T-44 Satu fitur Bisa (pilihan Gian, 2 jam, setelah semua Sebaiknya):** urutan saran: (1) poster QR dusun (paling murah, menambah nilai dampak), (2) ekspor CAP Ack (nilai integrasi API; hanya Sudah terima), (3) CCTV (cache 5 menit, mati di atas 80% kuota), (4) kupon QR, (5) kartu resmi (hanya kalau panitia mengizinkan).

## E3. Checklist area ini sebelum kirim
- [ ] 12 dusun + kontak terimpor, nomor nyata tim tidak ada di repo
- [ ] Skenario simulasi bersumber publik, label SIMULASI di semua layar
- [ ] `opsi_titik.csv` untuk S1 dan S2, selisih opsi terlihat
- [ ] `docs/UJI.md` semua Wajib lulus (penguji ≠ pembuat)
- [ ] `docs/KEPATUHAN.md` lengkap, checklist A13 20/20 ditandatangani Gian
- [ ] Video ≤ batas durasi, SIMULASI terlihat, tanpa logo
- [ ] README tujuh subjudul + komponen + audit + AI
---

# BAGIAN F. REFERENSI REPO OPEN SOURCE

Semua URL dan lisensi di bawah **dicek 12 Des 2026** dari berkas LICENSE di repo (raw.githubusercontent.com) atau metadata npm. Lisensi bisa berubah; cek lagi saat mengisi `docs/KOMPONEN.md` (T-36) dan catat versi yang benar-benar dipasang.

## F1. Dipakai langsung di CALDERA

| Repo | URL | Lisensi | Dipakai untuk | Tugas |
|---|---|---|---|---|
| Next.js | https://github.com/vercel/next.js | MIT | Web + route API (BFF), PWA | T-01, semua layar |
| Prisma | https://github.com/prisma/prisma | Apache-2.0 | ORM + migrasi PostgreSQL/SQLite | T-01, B6 |
| Zod | https://github.com/colinhacks/zod | MIT | Validasi skema bersama server/klien | T-02, T-28 |
| node-rs (`@node-rs/argon2`) | https://github.com/napi-rs/node-rs | MIT | Hash sandi Argon2id | T-17 |
| bcrypt.js (cadangan) | https://github.com/dcodeIO/bcrypt.js | BSD-3-Clause (npm `bcryptjs`) | Hash sandi kalau argon2 gagal dipasang | T-17 |
| Leaflet | https://github.com/Leaflet/Leaflet | BSD-2-Clause | Peta Diam, ruas, opsi titik, dropping; `L.tileLayer.wms` untuk KRB | T-18, T-22, T-23, T-24, T-40 |
| SMS Gateway for Android | https://github.com/capcom6/android-sms-gateway | Apache-2.0 | HP Android sebagai gateway SMS; webhook `sms:received` | T-08, T-09, T-20 |
| SMSGate client TS (opsional) | https://github.com/android-sms-gateway/client-ts | Apache-2.0 | Klien TypeScript resmi untuk API gateway (boleh dipakai alih-alih `fetch` manual) | T-08 |
| WireGuard Android | https://github.com/WireGuard/wireguard-android | Apache-2.0 | Terowongan HP ↔ VPS supaya mode Local Server bisa dipanggil server tanpa Firebase | T-08, T-29 |
| web-push | https://github.com/web-push-libs/web-push | MPL-2.0 | Web Push standar dengan VAPID, tanpa Firebase SDK | T-39 |
| Serwist (opsional) | https://github.com/serwist/serwist | MIT | Service worker/PWA untuk Next.js (alternatif `sw.js` tulisan tangan) | T-15 |
| Caddy | https://github.com/caddyserver/caddy | Apache-2.0 | Reverse proxy + HTTPS otomatis Let's Encrypt | T-29 |
| PostGIS (opsional) | https://github.com/postgis/postgis | GPL-2.0 | Kueri spasial di DB (berjalan sebagai layanan terpisah, tidak dibundel ke kode kita) | B2 |
| Vitest | https://github.com/vitest-dev/vitest | MIT | Tes unit | Semua |
| OSMnx | https://github.com/gboeing/osmnx | MIT | Unduh graf jalan + fitur OSM di Colab | T-21 |
| NetworkX | https://github.com/networkx/networkx | BSD-3-Clause | Dijkstra / jalur terpendek | T-21 |
| GeoPandas | https://github.com/geopandas/geopandas | BSD-3-Clause | Olah GeoJSON di Colab | T-21 |
| QGIS | https://github.com/qgis/QGIS | GPL-2.0 | Cek visual data jalan (alat kerja, bukan bagian runtime) | T-21 |
| gitleaks | https://github.com/gitleaks/gitleaks | MIT | Pindai rahasia di riwayat git | T-36, A13 no. 7 |
| pip-audit | https://github.com/pypa/pip-audit | Apache-2.0 | Audit dependensi Python notebook | T-36, A13 no. 6 |
| node-qrcode (Bisa) | https://github.com/soldair/node-qrcode | MIT | Buat QR poster/kupon | T-44 |
| html5-qrcode (Bisa) | https://github.com/mebjas/html5-qrcode | Apache-2.0 | Pindai QR kupon di peramban | T-44 |

Data: **OpenStreetMap** (ODbL, atribusi "© OpenStreetMap contributors") untuk ubin peta, jalan, permukiman. **API MAGMA** (PVMBG) sesuai aturan lomba dan NDA.

## F2. Alternatif yang dipertimbangkan (jangan dipakai kecuali gerbang memaksa)

| Repo | URL | Lisensi | Kenapa tidak dipakai sekarang |
|---|---|---|---|
| MapLibre GL JS | https://github.com/maplibre/maplibre-gl-js | BSD-3-Clause | Bagus untuk peta vektor, tetapi lebih berat untuk HP murah; Leaflet cukup |
| react-leaflet | https://github.com/PaulLeCam/react-leaflet | Hippocratic-2.1 (npm) | **Bukan lisensi OSI**, berisiko terhadap aturan "semua open source" |
| ntfy | https://github.com/binwiederhier/ntfy | Apache-2.0 (repo) | Alternatif notifikasi self-host; Web Push standar dipilih supaya tanpa aplikasi tambahan. Catatan: paket npm bernama `ntfy` berlisensi GPL-3.0 dan bukan dari pembuat yang sama, jangan dipasang |
| SMSGate Server (mode privat) | https://github.com/android-sms-gateway/server | Apache-2.0 | README-nya menyebut push ke HP lewat Firebase Cloud Messaging (relay upstream di mode privat), jadi tetap menyentuh layanan proprietary |
| pgRouting | https://github.com/pgRouting/pgrouting | GPL-2.0 | Routing di DB untuk peta jalan PASCA-09 (Tidak sekarang) |
| OSRM | https://github.com/Project-OSRM/osrm-backend | BSD-2-Clause (berkas LICENSE.TXT) | Server routing untuk hitung ulang otomatis PASCA-09 (Tidak sekarang) |

## F3. Pembanding pola: Panenin

| Hal | Isi |
|---|---|
| Repo | https://github.com/ayiinee/panenin (publik, Dart/Flutter + FastAPI + Supabase + layanan WhatsApp Node) |
| Lisensi | **Tidak ada berkas LICENSE** (dicek 12 Des). Artinya hak cipta penuh pemiliknya: **jangan menyalin kodenya**, ambil polanya saja |
| Yang layak ditiru | (1) Kontrak API sebagai berkas OpenAPI di `contracts/` dan skrip ekspor kontrak; (2) folder `docs/` terpisah per topik: `AGENT_API_SECURITY.md`, `AGENT_API_RUNBOOK.md`, `*_ARCHITECTURE.md`, `*_IMPLEMENTATION_PLAN.md`; (3) token layanan disimpan sebagai hash SHA-256 dan dibandingkan *constant-time*; (4) kode sekali pakai disimpan sebagai HMAC dengan *pepper*, kedaluwarsa 10 menit; (5) mutasi dua tahap (pratinjau → konfirmasi dengan kunci *idempotency*); (6) daftar "kemampuan terlarang" (tanpa endpoint SQL bebas, tanpa proxy HTTP bebas, tanpa `eval`); (7) aturan log yang melarang token, kode, nomor HP mentah; (8) `.env.example` yang memisahkan nilai publik front-end dan rahasia backend; (9) migrasi SQL bertanggal |
| Yang **tidak** ditiru | Fonnte (WhatsApp proprietary) dan layanan terkelola Supabase Cloud: bertentangan dengan aturan open source lomba tanpa izin panitia. Agen AI di dalam produk juga tidak relevan (larangan klaim "AI-powered") |
| Penerapan di CALDERA | Token undangan dan kode SMS: simpan hash-nya saja (`sha256(token)` di tabel `Undangan`), bandingkan constant-time. Tombol Web Push: kode sekali pakai HMAC + kedaluwarsa 10 menit. Kontrak B5 diekspor juga sebagai `contracts/caldera-api.openapi.yaml` (Bagian G4). Dokumen repo mengikuti Bagian G |

---

# BAGIAN G. DOKUMENTASI REPO YANG WAJIB ADA (DETAIL)

Semua dokumen di bawah ditulis di repo privat. Pemilik di kurung. Format bahasa Indonesia EYD, singkat, bisa diikuti orang yang baru membuka repo.

## G1. `README.md` (Ridho; data oleh Gian; instalasi oleh Acan) → A13 no. 3, 5, 6, 16

```markdown
# CALDERA
Confirmed Alerts, Learning, Dusun-level Evacuation, Relay, and Access.
> CALDERA bukan kanal peringatan resmi PVMBG. Sumber data: MAGMA Indonesia, PVMBG.

## 1. Nama dan deskripsi
## 2. Masalah yang diselesaikan        (Semeru 2021, Lewotobi 2024, dengan sumber)
## 3. Fitur dan cara kerja             (tiga fase, diagram alur, tangkapan layar berlabel SIMULASI)
## 4. Pemanfaatan API MAGMA            (tabel endpoint → fitur → jadwal → cache; aturan teks utuh; tanpa respons asli)
## 5. Teknologi                         (stack B2)
## 6. Instalasi dan penggunaan          (G2 diringkas: prasyarat, .env, migrasi, seed, worker, gateway SMS, akun demo fiktif)
## 7. Tautan repositori dan demo        (repo privat, URL HTTPS, video)
## 8. Daftar komponen dan lisensi       (tabel dari docs/KOMPONEN.md, termasuk OSM ODbL dan API MAGMA)
## 9. Hasil audit keamanan              (tautan docs/audit/*.txt + ringkasan temuan)
## 10. Asisten AI yang dipakai          (dari docs/AI.md: alat, untuk apa, bagian mana)
## 11. Data, privasi, dan NDA           (semua data orang sintetis; tempat data PVMBG disimpan: tabel CacheApi di DB server saja; tidak ada di repo)
## 12. Keterbatasan dan peta jalan      (fitur yang belum lulus disebut jujur; Toa ESP32, Bluetooth, LoRa, hitung ulang rute)
## 13. Tim
```

## G2. `docs/RUNBOOK.md` (Acan + Alifian): cara menjalankan dari nol

1. **Prasyarat:** Node.js LTS, PostgreSQL 15+ (atau SQLite), Python 3.11+ (notebook), HP Android 5.0+ dengan SIM + pulsa, VPS Ubuntu dengan domain.
2. **Klon + pasang:** `git clone <repo-privat> && cd caldera && npm ci`.
3. **Lingkungan:** `cp .env.example .env`, isi nilai (B4). Buat kunci: `openssl rand -base64 32` untuk `TOKEN_ENC_KEY` dan `SESSION_SECRET`; `npx web-push generate-vapid-keys` untuk VAPID (kalau T-39).
4. **DB:** `npx prisma migrate deploy && npm run seed` (memuat `data/sintetis/*` dan `data/privat/kontak.csv` kalau ada).
5. **Jalankan lokal:** `npm run dev` (web) dan `npm run worker` (polling + eskalasi) di terminal terpisah.
6. **Gateway SMS:** pasang APK dari rilis GitHub capcom6 → nyalakan Local Server → catat user/sandi → pasang WireGuard di HP dan VPS → isi `SMS_GATEWAY_URL/USER/PASS` → daftarkan webhook (curl di B7) → uji `POST /api/uji/sms`.
7. **Produksi (VPS):** `npm run build`; unit systemd `caldera-web.service` (`npm start`) dan `caldera-worker.service` (`npm run worker`), keduanya `Restart=always`, `EnvironmentFile=/etc/caldera/.env` (chmod 600). Caddyfile:
   ```
   domain-demo.example {
     reverse_proxy 127.0.0.1:3000
   }
   ```
8. **Cek sehat:** `GET /api/status` menjawab dengan atribusi; panel `/admin` menunjukkan kuota; `journalctl -u caldera-worker` tidak menunjukkan login berulang.
9. **Kalau kredensial bocor:** cabut/ganti di VPS, putar `TOKEN_ENC_KEY`, hapus baris `TokenMagma`, **lapor panitia segera** (Lampiran 2.7), catat di `docs/KEPUTUSAN.md`.

## G3. `docs/ARSITEKTUR.md` (Acan)

```
[Worker Node] --(token, server only)--> [API MAGMA]
     | tulis CacheApi, Kejadian, Eskalasi
     v
[PostgreSQL] <--> [Next.js route API] <--> [Peramban: dasbor BPBD/desa, halaman kepala dusun, Kabar Warga]
     ^                    |
     |                    +--(HTTP lewat WireGuard)--> [HP Android gateway] --SMS--> [HP kepala dusun/relawan]
     +--(webhook HTTPS sms:received)----------------- [HP Android gateway] <--SMS balasan YA/SUDAH--
[Colab: OSMnx/NetworkX] --> data/gis/*.geojson, opsi_titik.csv --> /api/opsi-titik
```
Isi: komponen dan tanggung jawabnya, alur data per fase (A6), diagram urutan "kejadian → SMS → YA → Peta Diam" dan "diam 3 menit → cadangan → 6 menit → BPBD", keputusan desain (worker terpisah, polling bukan websocket, Leaflet bukan react-leaflet, Local Server + WireGuard bukan mode Cloud).

## G4. `contracts/caldera-api.openapi.yaml` (Acan, dari B5)
- OpenAPI 3.1, satu path per baris A9.3, skema dari Zod (boleh dibangkitkan dengan pustaka open source seperti `zod-to-openapi`; cek lisensi dulu) atau ditulis tangan.
- Setiap path mencantumkan `security` (cookie sesi / token undangan / token perangkat / rahasia webhook) dan peran yang diizinkan (`x-peran: [R2]`).
- Contoh request/response = contoh fiktif B5. Front-end memakai berkas ini sebagai sumber kebenaran kontrak.

## G5. `docs/KEAMANAN.md` (Alifian, dari T-28)
- Tabel route → autentikasi → peran → skema Zod → batas laju.
- Daftar kontrol: hash sandi Argon2id; sesi 8 jam; token undangan disimpan sebagai hash; kode sekali pakai HMAC + kedaluwarsa 10 menit; webhook rahasia bersama constant-time; batas laju; validasi unggahan (T-42); MAGMA hanya dari server; token MAGMA AES-256-GCM.
- **Kemampuan terlarang** (pola Panenin): tidak ada endpoint SQL bebas, proxy HTTP bebas (kecuali `/api/wms` dengan daftar layer tetap), `eval`, atau endpoint admin tanpa sesi.
- **Aturan log:** tanpa token, sandi, kode sekali pakai, nomor HP penuh, isi `.env`.

## G6. `docs/DATA.md` (Gian)
- Kamus data tiap entitas B6 (kolom, tipe, contoh fiktif, nyata/sintetis, masa simpan: BacaWarga 30 hari).
- Format CSV T-03 dan T-21, skenario simulasi T-07 + sumber publiknya.
- Atribusi OSM, asumsi jangkauan 400-1.200 m / 2 km + sumbernya, asumsi 1 paket per rumah.
- Pernyataan NDA: daftar tempat data PVMBG berada (hanya tabel `CacheApi` di DB server), tidak ada di repo/fixture/video.

## G7. `docs/SMS.md` (Alifian, dari T-08)
- Versi aplikasi gateway, mode yang dipakai, langkah pasang (dengan tangkapan layar tanpa kredensial), konfigurasi WireGuard (tanpa kunci), perintah daftar webhook, format SMS keluar (A9.4), aturan parsing balasan (B7), hasil uji panjang SMS (berapa bagian, sampai utuh atau tidak), biaya pulsa perkiraan.

## G8. `docs/UJI.md` (Gian, T-30) dan `docs/KEPATUHAN.md` (Gian, T-37)
- UJI: tabel ID fitur → kriteria → hasil → penguji → tanggal → catatan.
- KEPATUHAN: checklist T-37 + checklist A13 20 butir dengan status dan bukti (tautan berkas/tangkapan layar).

## G9. `docs/KOMPONEN.md` (Acan, T-36) dan `docs/audit/`
- Tabel: nama, versi terpasang, sumber (URL repo/npm/PyPI), lisensi, dipakai untuk apa. Bangkitkan dasar tabel dengan `npx license-checker --production --csv` (cek lisensi alat itu dulu) lalu rapikan.
- `docs/audit/npm-audit.txt`, `pip-audit.txt`, `gitleaks.txt` + tanggal dijalankan.

## G10. `docs/AI.md` (semua, dirangkum Ridho) → A13 no. 16
| Alat AI | Dipakai oleh | Untuk apa | Bagian kode/dokumen |
|---|---|---|---|
| (isi, mis. Claude, Copilot) | (nama) | (mis. kerangka route, tes, draf README) | (folder/berkas) |
Tambahkan pernyataan: tidak ada App ID, Secret Key, token, atau respons data asli API MAGMA yang dimasukkan ke alat AI. (Revisi 12 Des: dokumentasi API publik dari panitia boleh dipakai sebagai rujukan agen; sebutkan di sini kalau dipakai.)

## G11. `docs/KEPUTUSAN.md` (Gian)
Log keputusan bertanggal: hasil tiap gerbang, jawaban panitia (T-31), perubahan kontrak, fitur yang dipotong, insiden. Satu baris per keputusan: tanggal/jam WIB, keputusan, alasan, siapa memutuskan.

---

# BAGIAN P. CONCEPT BRIEF: PERAN, KANAL, JOURNEY, ARSITEKTUR, DAN DEPLOY

> Bagian ini ditulis dengan gaya *concept brief* (ringkasan eksekutif, persona dan JTBD, journey per peran, lapisan fitur, arsitektur bergambar, deploy, pitch) supaya enak dibaca juri, mentor, dan anggota baru. Detail teknis dan kriteria penerimaan tetap di Bagian A sampai G. Semua orang dan data di contoh **fiktif**.

> **What if every official volcano warning came with a delivery receipt, from the hamlet head's phone to the last house without a phone?**

## P1. Executive Summary

**CALDERA** adalah aplikasi web terpasang (PWA) yang memastikan **kabar resmi PVMBG benar-benar sampai dan diumumkan di setiap dusun**, lalu memastikan **bala bantuan (pangan, air bersih, obat, selimut, terpal, masker, dan lainnya) sampai ke titik yang masih bisa dijangkau** setelah erupsi.

Rantai yang biasanya berhenti di **kirim → berharap sampai** diubah menjadi **kirim → terima → umumkan → dihitung → yang diam didatangi**.

**Nilai utama:** BPBD tidak lagi bertanya "sudah sampai belum?" di sepuluh grup WhatsApp. Dalam 6 menit, peta menunjukkan dusun mana yang sudah mengumumkan, mana yang baru menerima, dan mana yang diam dan harus didatangi.

**Prinsip produk:** CALDERA **bukan** kanal peringatan resmi, **tidak** menafsir status gunung, **tidak** menyebut tempat "aman". CALDERA hanya mengantar teks resmi apa adanya dan mengukur apakah teks itu sampai.

**Bentuk:** satu aplikasi web Next.js (monolit), tampil sebagai "aplikasi" di HP lewat PWA, ditambah satu HP Android yang menjadi pengirim SMS. Tidak ada aplikasi yang harus diunduh dari Play Store oleh warga atau kepala dusun.

## P2. Kesesuaian dengan rubrik MAGMA API Hack 2026

| Kriteria (bobot) | Yang dijawab CALDERA | Bukti yang bisa dilihat juri |
|---|---|---|
| Relevansi dan dampak (25) | Celah Semeru 2021 (pesan tanpa tanda terima) dan Lewotobi 2024 (pasokan di seberang jalan putus) | Peta Diam berubah warna langsung; angka "x dari 12 dusun sudah mengumumkan" |
| Inovasi (20) | Tanda terima dua tingkat (dusun + rumah) memakai grup WhatsApp yang sudah ada + logistik yang menyimpan rujukan rilis MAGMA | Alur SMS YA/SUDAH → eskalasi → Kabar Warga dalam satu video |
| Integrasi API MAGMA (20) | status-date, ven/latest, VAR, feed CAP, my-location, WMS KRB dipakai di tiga fase | Panel status resmi + label "berada di area pesan CAP PVMBG" |
| Fungsionalitas dan keamanan (20) | Satu PWA jalan di HP murah, 20 butir checklist lomba | Demo HTTPS dari HP juri sendiri, label SIMULASI, atribusi di semua layar |
| Keberlanjutan (15) | Memakai WhatsApp, toa, dan HP yang sudah ada; semua open source; biaya utama hanya pulsa SMS kepala dusun | Tabel biaya + daftar komponen open source |

## P3. Peta peran: siapa saja yang ada di CALDERA

CALDERA punya **dua dunia peran**: peran **di dalam produk** (orang di lapangan) dan peran **di balik produk** (tim kita yang membangun dan menjalankan demo).

### P3.1 Peran di dalam produk

| Kode | Peran | Persona (fiktif) | Masuk lewat | Kanal yang ia terima | Perangkat realistis | Data pribadi yang disimpan |
|---|---|---|---|---|---|---|
| R1 | Admin sistem | Tim CALDERA saat lomba | Login dasbor (email + sandi) | Panel admin web | Laptop | Email, hash sandi |
| R2 | Petugas BPBD (Pusdalops) | Mbak Rina, 29 | Login dasbor | Dasbor web; (Sebaiknya) Web Push | Laptop kantor + HP | Email, hash sandi |
| R3 | Admin desa / posko | Pak Anwar, 45 | Login dasbor versi desa | Dasbor web | HP Android / laptop desa | Email, hash sandi |
| R4 | Kepala dusun | Pak Darmo, 54 | **Tautan undangan bertoken** (tanpa sandi) | **SMS** (utama), halaman web terpasang, (Sebaiknya) Web Push | HP Android murah, kadang tanpa paket data | Nama, nomor HP (sintetis saat lomba) |
| R5 | Kontak cadangan | Mas Yudi, 31 | Tautan undangan bertoken | SMS saat eskalasi | HP apa saja | Nama, nomor HP |
| R6 | Relawan / NGO | Bu Siti, 38 | Login (akun dibuat BPBD) | SMS + dasbor relawan | HP Android | Nama, nomor HP, email |
| R7 | Perantau (Bisa) | Dimas, 26, kerja di Surabaya | Kode langganan | (Bisa) Web Push "dusun asalmu belum menjawab" | HP | Tidak ada selain langganan push |
| R8 | Warga ber-HP | Yoga, 17 | **Tautan dari grup WhatsApp** atau poster QR, tanpa akun | Halaman Kabar Warga, (Sebaiknya) Web Push | HP apa saja | **Tidak ada**: hanya token perangkat acak |
| R8' | Warga tanpa HP | Mbah Sumi, 71 | Tidak masuk | **Suara toa masjid** (Naskah Toa) + kunjungan | - | Tidak ada; dihitung sebagai angka oleh kepala dusun |

### P3.2 Peran di balik produk (tim)

| Anggota | Peran di tim | Pemilik di produk | Akses yang ia pegang saat lomba | Tidak boleh |
|---|---|---|---|---|
| Gian | GIS + koordinator, pemutus gerbang | Data dusun, simulasi, analisis jalan, layar 3 opsi, uji, kepatuhan | Akun R1 demo, data sintetis | Commit nomor HP asli tim |
| Salwa | Front-end, pemilik dokumen | Semua layar R4, R8, pasca; komponen atribusi | Akun R1 demo, mock JSON | Menampilkan teks resmi yang sudah diubah |
| Acan | Back-end | Server, klien MAGMA, kejadian, SMS, eskalasi, audit | **Satu-satunya** yang memegang App ID/Secret Key MAGMA di `.env` produksi (bersama Alifian untuk server) | Membagikan kredensial lewat chat |
| Alifian | Full-stack async, operator infrastruktur | HP gateway SMS, login, validasi, Peta Diam, deploy, pengiriman | Akses VPS, HP gateway, akun hosting | Membuka port gateway ke internet tanpa terowongan |
| Ridho | Riset, dokumentasi, video | Pertanyaan panitia, README, video, konten panduan | Akun R1 demo untuk rekaman | Merekam nomor HP atau token di video |

### P3.3 Matriks hak akses (diperiksa di server)

| Tindakan | R1 | R2 | R3 | R4/R5 | R6 | R8 |
|---|:-:|:-:|:-:|:-:|:-:|:-:|
| Lihat teks resmi + status | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Ubah teks resmi PVMBG | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ |
| Putar Mode Simulasi | ✓ | ✓ | ✗ | ✗ | ✗ | ✗ |
| Kirim kejadian ke dusun | ✓ | ✓ | ✗ | ✗ | ✗ | ✗ |
| Lihat Peta Diam semua dusun | ✓ | ✓ | desanya saja | ✗ | ✗ | ✗ |
| Sudah terima / Sudah diumumkan | ✗ | ✗ | ✗ | dusunnya saja | balas SMS saja | ✗ |
| Isian warga tanpa HP | ✗ | ✗ | ✗ | dusunnya saja | ✗ | ✗ |
| Saya sudah baca / di titik kumpul | ✗ | ✗ | ✗ | ✗ | ✗ | ✓ (1x per perangkat) |
| Impor dusun + kontak, SMS uji | ✓ | ✗ | ✓ | ✗ | ✗ | ✗ |
| Tandai ruas jalan tutup (wajib sumber) | ✗ | ✓ | ✗ | ✗ | ✗ | ✗ |
| Pilih opsi titik distribusi | ✗ | ✓ | ✗ | ✗ | ✗ | ✗ |
| Catat dropping (GPS) | ✗ | ✓ | ✗ | ✗ | ✓ | ✗ |
| Konfirmasi bantuan tiba + jadwal | ✗ | ✗ | ✓ | dusunnya saja | ✗ | ✗ |
| Lihat identitas warga | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ (tidak disimpan) |
| Lihat kuota API + log audit | ✓ | ✗ | ✗ | ✗ | ✗ | ✗ |

## P4. Kanal: apa yang lewat SMS, WhatsApp, web, dan Web Push

```mermaid
flowchart LR
    MAGMA[(API MAGMA PVMBG)] -->|server saja, token| SRV[Server CALDERA]
    SRV -->|SMS lewat HP gateway| KD[Kepala dusun / cadangan / relawan]
    KD -->|balas YA / SUDAH| SRV
    SRV -->|halaman web bertoken| KD
    KD -->|tombol Bagikan wa.me, dikirim dari HP kepala dusun sendiri| GRUP[Grup WhatsApp dusun / RT]
    GRUP -->|tautan Kabar Warga| WARGA[Warga ber-HP]
    WARGA -->|Saya sudah baca| SRV
    KD -->|Naskah Toa dibacakan lewat toa masjid| LANSIA[Warga tanpa HP]
    KD -->|isian jumlah rumah| SRV
    SRV -->|Peta Diam, eskalasi| BPBD[Dasbor BPBD]
    SRV -. Sebaiknya: Web Push .-> KD
    SRV -. Sebaiknya: Web Push .-> WARGA
```

| Kanal | Arah | Untuk siapa | Kenapa kanal ini | Siapa yang membayar | Status open source | Prioritas |
|---|---|---|---|---|---|---|
| **SMS** | Server → kepala dusun, cadangan, relawan; balasan kembali ke server | R4, R5, R6 | Sampai ke HP biasa tanpa paket data dan tanpa aplikasi; jumlah penerima kecil (1-2 per dusun) | Pulsa HP gateway | SMS Gateway for Android (Apache-2.0) | **Wajib, utama** |
| **WhatsApp lewat tautan wa.me** | HP kepala dusun → grup warga (manusia menekan Kirim) | R8 | Warga sudah berkumpul di grup WA; gratis; teks resmi utuh + tautan konfirmasi | Kuota data kepala dusun | **Server tidak memanggil WhatsApp sama sekali**; tetap ditanyakan ke panitia | **Wajib** |
| **Web (PWA)** | Dua arah | Semua | Satu kode untuk HP dan laptop, bisa dipasang di layar utama, terbuka luring | Hosting | Next.js (MIT) | **Wajib** |
| **Web Push** | Server → HP yang mengizinkan | R4, R5, R8, R7 | Notifikasi tanpa aplikasi toko; iPhone hanya kalau PWA dipasang | Gratis | Standar terbuka, pustaka `web-push` (MPL-2.0), **tanpa Firebase SDK** | Sebaiknya |
| **Suara (toa)** | Kepala dusun → warga sekitar masjid | R8' | Satu-satunya kanal untuk lansia tanpa HP | - | - | **Wajib** (layar Naskah Toa) |
| **Telepon/kunjungan** | BPBD → dusun diam | R4/R5 | Eskalasi terakhir; manusia tetap di lingkar | - | - | **Wajib** (daftar "perlu didatangi") |
| WhatsApp API / Fonnte | Server → semua | - | Otomatis | Berbayar | Proprietary | Tidak dipakai tanpa izin tertulis |

## P5. Journey per peran (JTBD + langkah + layar + data)

### P5.1 Kepala dusun (R4) — Pak Darmo

**JTBD:** *Ketika ada kabar resmi tentang gunung, saya ingin langsung tahu, membacanya utuh, dan mengumumkannya dengan benar, sehingga warga saya tidak terlambat tahu dan saya tidak disalahkan karena salah sampaikan.*

| Fase | Langkah | Yang ia lihat / lakukan | Kanal | Data yang tercatat |
|---|---|---|---|---|
| Pra | 1. Terima tautan undangan | SMS dari admin desa berisi tautan `/k/<token>` | SMS | Undangan dibuka |
| Pra | 2. Panduan 3 langkah | Kartu bergambar: terima pesan → balas YA / tekan tombol → bagikan ke grup | Web | Panduan dilihat |
| Pra | 3. Pasang ke layar utama | Ikon CALDERA muncul seperti aplikasi | PWA | - |
| Pra | 4. Uji SMS | SMS "UJI ... Balas YA KODE" → balas YA → status **Lulus** | SMS | `lulusUji=true` |
| Saat | 5. Kabar masuk | SMS "[CALDERA] SIMULASI, BUKAN STATUS RESMI ... teks resmi utuh ... Balas YA KQ7M" | SMS (+ Web Push) | SMS terkirim |
| Saat | 6. Balas YA | Ketik `YA KQ7M` | SMS | TandaTerima DITERIMA → biru muda |
| Saat | 7. Buka Naskah Toa | Huruf besar: pembuka, teks resmi utuh, penutup; tombol Layar jangan mati | Web | - |
| Saat | 8. Umumkan lewat toa | Membaca keras di masjid | Suara | - |
| Saat | 9. Bagikan ke grup | Tombol Bagikan → WhatsApp terbuka dengan teks siap kirim → pilih grup dusun | wa.me | - |
| Saat | 10. Balas SUDAH | Ketik `SUDAH KQ7M` atau tekan Sudah saya umumkan | SMS/Web | DIUMUMKAN → biru tua |
| Saat | 11. Isi warga tanpa HP | "6 rumah" | Web | IsianManual |
| Pasca | 12. Bantuan tiba | Kartu "Bantuan menunggu konfirmasi" → Bantuan sudah tiba + jadwal ambil | Web | Dropping.tiba, jadwal |
| Pasca | 13. Kabari warga | Bagikan titik ambil ke grup | wa.me | - |

**Kalau Pak Darmo diam:** menit 3 SMS ke Mas Yudi (cadangan); menit 6 dusun jadi ungu di dasbor BPBD dan masuk daftar "perlu ditelepon atau didatangi".

### P5.2 Kontak cadangan (R5) — Mas Yudi

**JTBD:** *Ketika kepala dusun tidak bisa dihubungi, saya ingin tahu bahwa giliran saya mengambil alih, sehingga dusun tidak tertinggal kabar.*
Langkah: menerima SMS eskalasi "Kepala dusun belum menjawab. Mohon umumkan." → langkah 6-11 yang sama → jawabannya menghentikan eskalasi. Ia tidak menerima apa pun sebelum menit ke-3.

### P5.3 Petugas BPBD (R2) — Mbak Rina

**JTBD:** *Ketika ada kabar resmi baru, saya ingin melihat dalam satu layar dusun mana yang belum menerima atau belum mengumumkan, sehingga saya bisa mengirim orang ke tempat yang tepat sebelum terlambat.*

1. Login dasbor → kejadian baru muncul (dari data resmi atau simulasi) dengan teks resmi utuh dan atribusi.
2. Lihat **urutan kirim** (dusun di area pesan CAP dulu) → tekan Kirim (atau otomatis).
3. Pantau **Peta Diam**: abu → biru muda → biru tua; ungu = diam. Metrik: menit sejak kejadian, x/12 menjawab, x/12 mengumumkan, perkiraan jangkauan warga.
4. Dusun ungu → telepon atau kirim petugas → tekan **Petugas dikirim** (tercatat).
5. Pasca: tandai ruas tutup (sumber + waktu wajib) → bandingkan 3 opsi titik distribusi → pilih → catat dropping.
6. Setelah kejadian: lihat lini waktu dan rapor latihan (Sebaiknya) untuk evaluasi.

### P5.4 Admin desa / posko (R3) — Pak Anwar

**JTBD:** *Saya ingin data dusun dan nomor kepala dusun selalu benar dan tahu kapan bantuan tiba, sehingga kabar dan bantuan tidak nyasar.*
Impor CSV dusun + kontak → kirim SMS uji → lihat siapa yang belum lulus → perbarui nomor → (pasca) konfirmasi bantuan tiba + jadwal ambil di posko → bagikan ke grup.

### P5.5 Relawan / NGO (R6) — Bu Siti

**JTBD:** *Saya ingin menerima kabar resmi yang sama dengan kepala dusun dan mencatat bantuan apa saja yang saya antar (pangan, air, obat, selimut, terpal, masker) tanpa repot, sehingga tidak ada titik yang terlewat atau dobel.*
Menerima SMS kejadian (balas YA) → membantu warga tanpa HP → (pasca) buka `/relawan/dropping` → **Ambil lokasi saya** (GPS) → centang kategori bantuan (mis. Pangan 80, Air bersih 40) → simpan. Ia tidak mencatat nama warga.

### P5.6 Warga ber-HP (R8) — Yoga

**JTBD:** *Ketika ada kabar di grup WhatsApp, saya ingin yakin itu teks resmi dan tahu harus ke mana, sehingga saya dan keluarga bisa bertindak.*
Buka tautan dari grup → layar privasi sekali ("kami tidak meminta nama, nomor, atau lokasi") → baca teks resmi + atribusi → **Saya sudah baca** → lihat titik kumpul yang ditetapkan BPBD → **Saya sudah di titik kumpul** → (pasca) lihat titik ambil yang dikonfirmasi petugas desa dan jadwalnya. Halaman tetap terbuka saat sinyal hilang.

### P5.7 Warga tanpa HP (R8') — Mbah Sumi

**JTBD (dari sisi keluarganya):** *Saya ingin Mbah tetap mendengar kabar resmi walau tidak punya HP.*
Mendengar Naskah Toa dari masjid atau didatangi kepala dusun/relawan → dihitung sebagai angka di isian manual (tanpa nama) → angka ini tampil **terpisah** dari angka warga ber-HP.

### P5.8 Perantau (R7, Bisa) — Dimas

**JTBD:** *Ketika dusun asal saya belum menjawab, saya ingin diberi tahu supaya bisa menelepon keluarga.*
Berlangganan dengan kode dari kepala dusun → menerima Web Push hanya kalau dusunnya diam → tombol **Sudah saya telepon**.

## P6. Fitur dalam tiga lapisan (ringkas, detail di A7)

| Lapisan | Learning (pra) | Confirmed Alerts + Relay (saat) | Access (pasca) |
|---|---|---|---|
| **Wajib** | Impor dusun, tautan undangan, panduan 3 langkah, SMS uji | Klien MAGMA + rem kuota, pembentuk kejadian, Mode Simulasi, atribusi, SMS YA/SUDAH, Naskah Toa, Bagikan wa.me, Kabar Warga, isian tanpa HP, Peta Diam, eskalasi, panel status | Ruas jalan + sumber, analisis jalan Colab, 3 opsi titik, geotag dropping, konfirmasi tiba, titik ambil warga |
| **Sebaiknya** | Latihan bersama + rapor | Web Push, layer KRB WMS, foto tanpa wajah | Persetujuan rencana dengan rujukan rilis MAGMA |
| **Bisa** | Poster QR, kartu resmi | CCTV, CAP Ack, Telepon Keluarga | Kupon QR |
| **Tidak sekarang** | Kuis + suara lansia | Toa ESP32, bunyi kode, Bluetooth, LoRa | Hitung ulang rute otomatis |

## P7. Arsitektur: satu monolit, terasa seperti aplikasi

### P7.1 Kenapa monolit

Satu repo Next.js berisi **tampilan + API** (route handler), ditambah **satu proses worker** dari kode yang sama. Alasannya: lima orang, 36 jam, satu kontrak API; tidak ada waktu mengurus banyak layanan. Yang **tidak** monolit hanya dua hal di luar server: **HP Android gateway SMS** dan **notebook Colab** (dijalankan sekali, hasilnya berkas).

```mermaid
flowchart TB
    subgraph HP_Pengguna[HP dan laptop pengguna]
        PWA[PWA CALDERA: dasbor BPBD/desa, halaman kepala dusun, Kabar Warga]
        SW[Service worker: luring + Web Push]
        WA[Aplikasi WhatsApp di HP kepala dusun]
    end
    subgraph Server[Server CALDERA, satu kode Next.js]
        WEB[Next.js: halaman + route API /api/*]
        WRK[Worker: polling MAGMA tiap 60-120 detik, eskalasi tiap 15 detik]
        DB[(PostgreSQL: dusun, kejadian, tanda terima, cache API, audit)]
    end
    subgraph Luar[Di luar server]
        GW[HP Android gateway: SMS Gateway for Android]
        COLAB[Colab: OSMnx + NetworkX, dijalankan sebelum demo]
        MAGMA[(API MAGMA PVMBG)]
    end
    PWA <-->|HTTPS| WEB
    SW --- PWA
    PWA -->|wa.me, buka aplikasi lokal| WA
    WEB <--> DB
    WRK <--> DB
    WRK -->|token, server saja| MAGMA
    WEB -->|kirim SMS lewat terowongan WireGuard| GW
    GW -->|webhook HTTPS balasan YA/SUDAH| WEB
    GW -->|SMS| KD[(HP kepala dusun)]
    COLAB -->|GeoJSON + CSV di repo| WEB
```

### P7.2 Pengalaman "aplikasi" tanpa toko aplikasi

| Yang orang rasakan | Bagaimana dicapai | Catatan |
|---|---|---|
| Ikon CALDERA di layar utama | **PWA**: `manifest.webmanifest` + service worker; Android Chrome menawarkan "Pasang aplikasi", iPhone lewat Bagikan → Tambahkan ke Layar Utama | Panduan pemasangan ada di T-19 |
| Terbuka tanpa sinyal | Service worker menyimpan kabar terakhir + layar inti | "Disimpan pukul ..." selalu tampil |
| Notifikasi | **SMS** untuk kepala dusun (pasti sampai). **Web Push** (Sebaiknya) untuk yang memasang PWA | iPhone: Web Push hanya kalau PWA dipasang |
| "Kirim ke grup WA" | `wa.me` membuka aplikasi WhatsApp di HP itu sendiri | Server tidak menyentuh WhatsApp |
| Pengirim SMS otomatis | **Satu HP Android** milik tim dengan aplikasi open source SMS Gateway for Android | Ini satu-satunya "aplikasi native" di sistem, dan hanya dipasang di HP operator |

**Pertanyaan tim: "kita ada aplikasi juga, gimana?"** Tafsiran yang dipakai dokumen ini: "aplikasi" = **PWA terpasang** (untuk pengguna) + **HP gateway** (untuk operator). Kalau tim tetap ingin **APK** untuk ditunjukkan di demo, ada dua jalan open source yang membungkus PWA yang sama tanpa menulis ulang kode:

| Pilihan | Repo | Lisensi | Hasil | Biaya waktu | Saran |
|---|---|---|---|---|---|
| Trusted Web Activity | https://github.com/GoogleChromeLabs/bubblewrap | Apache-2.0 | APK yang membuka PWA kita layar penuh | ±2 jam + perlu `assetlinks.json` di domain | Bisa, **hanya setelah Gerbang B** |
| Capacitor | https://github.com/ionic-team/capacitor | MIT | Proyek Android yang memuat web kita | Lebih lama, menambah build Android | Tidak sekarang |

PRD menulis aplikasi Android/iOS sebagai *non-goal*. **Keputusan tim (Gian):** tetap PWA saja (disarankan), atau tambah APK Bubblewrap sebagai butir Bisa.

### P7.3 Apa yang jalan di mana

| Komponen | Jalan di | Pemilik | Kenapa di sana |
|---|---|---|---|
| Halaman BPBD, desa, relawan, kepala dusun, warga | Peramban HP/laptop (PWA) | Salwa, Alifian, Gian | Satu kode untuk semua perangkat |
| Route API `/api/*` | Server (Node) | Acan, Alifian | Hak akses, validasi, DB |
| Worker polling MAGMA + eskalasi | Server, proses selalu hidup | Acan | Butuh jadwal 15-120 detik dan token yang awet; **tidak cocok serverless** |
| DB PostgreSQL | Server | Acan | Satu sumber kebenaran |
| Token MAGMA | Server, terenkripsi di DB | Acan | Aturan lomba: hanya dari server, login maks 1x/jam |
| Kirim/terima SMS | HP Android gateway | Alifian | SMS butuh kartu SIM |
| Analisis jalan | Colab (sekali), hasil di repo | Gian | Berat, tidak perlu real-time untuk demo |
| Ubin peta | Server ubin OSM (dengan atribusi) | - | Basemap terbuka |

### P7.4 Alur saat bencana (diagram urutan)

```mermaid
sequenceDiagram
    participant W as Worker
    participant M as API MAGMA
    participant S as Server CALDERA
    participant G as HP gateway
    participant K as Kepala dusun
    participant C as Cadangan
    participant B as Dasbor BPBD
    participant R as Warga
    W->>M: polling status-date (60 dtk), ven/latest (120 dtk), feed CAP
    M-->>W: data berubah
    W->>S: buat 1 kejadian (teks utuh + SHA-256)
    S->>G: kirim SMS sesuai urutan kirim
    G->>K: SMS teks resmi + Balas YA kode
    K->>G: YA KQ7M
    G->>S: webhook sms:received
    S->>B: dusun biru muda
    K->>R: Naskah Toa + Bagikan wa.me ke grup
    R->>S: Saya sudah baca
    K->>G: SUDAH KQ7M
    G->>S: webhook
    S->>B: dusun biru tua, angka warga naik
    Note over S,C: dusun lain diam 3 menit
    S->>G: SMS ke cadangan
    Note over S,B: diam 6 menit
    S->>B: dusun ungu, perlu ditelepon/didatangi
    B->>S: Petugas dikirim
```

## P8. Deploy: lingkungan, versi, dan pilihan hosting

### P8.1 Tiga lingkungan

| Lingkungan | Tujuan | Di mana | Data | Kredensial MAGMA | SMS |
|---|---|---|---|---|---|
| **Lokal** | Tiap orang membangun | Laptop masing-masing (`npm run dev`) | Mock JSON (`NEXT_PUBLIC_PAKAI_MOCK=1`) + SQLite/Postgres lokal | **Tidak ada** | Tidak; pakai tombol web |
| **Staging / preview** | Tim mengecek tampilan dan alur sebelum digabung | Pratinjau per PR (lihat P8.3) | Data sintetis + Mode Simulasi | **Tidak ada** (pakai cache rekaman sintetis) | Tidak, atau ke 1 HP tim |
| **Produksi demo** | URL yang dikirim ke panitia dan dipakai di video | VPS dengan HTTPS (lihat opsi P8.3) | Data sintetis + Mode Simulasi + data resmi lewat cache | **Hanya di sini** | HP gateway asli ke HP tim |

**Penting: hanya SATU lingkungan boleh memegang App ID dan Secret Key MAGMA.** Login sukses dibatasi 1 kali per jam per app_id; kalau staging dan produksi sama-sama login, keduanya bisa saling mengunci dan kuota harian 5.000 terbagi. Staging dan lokal tidak pernah memanggil API MAGMA.

### P8.2 Versi dan rilis

| Versi (tag git) | Kapan | Isi minimal | Siapa menandai |
|---|---|---|---|
| `v0.1.0-gerbang-a` | Sab 15.00 | Kejadian simulasi → halaman kepala dusun → tombol Sudah terima mengubah data | Gian |
| `v0.5.0-gerbang-b` | Sab 23.00 | Semua Wajib saat bencana daring HTTPS: SMS nyata YA/SUDAH, eskalasi, Peta Diam, Kabar Warga | Gian |
| `v0.9.0-kunci` | Min 12.00 | Semua Wajib lulus kriteria; tidak ada fitur baru setelah ini | Gian |
| `v1.0.0` | Min ≤ 20.00 | Versi yang dikirim: README, audit, video, checklist 20/20 | Gian + Alifian |
| `v1.0.x` | Kalau perlu | Perbaikan bug saja, tanpa fitur | Acan |

Aturan: `main` selalu bisa dideploy; kerja di cabang `nama/T-xx`; PR kecil; deploy produksi **hanya dari tag**. Tampilkan versi + hash commit kecil di footer dasbor ("v0.5.0 · a1b2c3d") supaya juri dan tim tahu versi mana yang dilihat. Catat tiap rilis di `CHANGELOG.md`.

### P8.3 Pilihan hosting: jujur soal Vercel

Salf menilai juri kemungkinan lebih melihat **tampilan dan demo** daripada kode, jadi kemudahan Vercel menarik. Ini perbandingannya, berdasarkan dokumentasi resmi Vercel yang dicek 12 Des 2026.

| Hal | **A. Semua di VPS** (Caddy + systemd) | **B. Hibrida: tampilan di Vercel, backend di VPS** | **C. Semua di Vercel** |
|---|---|---|---|
| Polling MAGMA 60-120 detik + eskalasi 15 detik | ✓ worker selalu hidup | ✓ worker di VPS | ✗ Cron Hobby hanya **1x sehari** dengan presisi ±59 menit; fungsi maks 300 detik; tidak ada proses selalu hidup |
| Token MAGMA awet (login 1x/jam) | ✓ di DB VPS | ✓ di VPS saja; Vercel tidak memegang rahasia | Berisiko: tiap fungsi bisa *cold start* |
| Webhook SMS dari HP gateway | ✓ | ✓ diarahkan ke domain API VPS | Bisa, tetapi DB tetap butuh layanan luar |
| HTTPS | ✓ Caddy otomatis | ✓ keduanya | ✓ |
| Pratinjau per PR untuk tim | Manual | ✓ otomatis (bagus untuk Salwa dan review tampilan) | ✓ |
| Kecepatan tampilan untuk juri | Baik (satu server) | Sangat baik (CDN) | Sangat baik |
| Aturan lomba "semua komponen open source; layanan proprietary butuh alternatif open source atau izin tertulis" | ✓ paling aman | **Perlu ditanyakan**: Vercel adalah layanan hosting proprietary. Alternatif open source jelas ada (opsi A), jadi bisa diargumenkan, tetapi lebih aman dengan izin tertulis | **Perlu izin** + tidak cocok teknis |
| Siapa yang harus menyambungkan | Alifian (akses VPS) | Pemilik repo GitHub menghubungkan repo ke akun Vercel; kalau repo milik organisasi GitHub, cek apakah paket Hobby bisa mengimpornya | Sama |
| Akses panitia | URL publik HTTPS | Deployment Protection Vercel menyalakan Vercel Authentication di pratinjau; **matikan untuk URL produksi** atau pakai Shareable Link supaya panitia tidak diminta login | Sama |
| Biaya | VPS kecil | VPS kecil + Vercel Hobby (gratis; cek syarat penggunaan Hobby) | Gratis (Hobby) tetapi fitur kurang |

**Rekomendasi dokumen ini (belum diputuskan tim):**
1. **Produksi yang dikirim ke panitia: Opsi A (semua di VPS).** Paling patuh aturan, paling sedikit bagian bergerak, dan worker serta token MAGMA memang butuh server yang selalu hidup.
2. **Vercel dipakai untuk pratinjau tampilan (staging) saja**, tanpa kredensial MAGMA, memakai mock dan simulasi. Ini memberi kecepatan review tampilan yang diinginkan Salf tanpa mempertaruhkan kepatuhan.
3. **Opsi B untuk produksi hanya kalau panitia menjawab tertulis bahwa hosting Vercel boleh.** Caranya: Next.js di Vercel dengan *rewrite* `/api/*` ke `https://api.<domain>` (VPS), jadi peramban tetap satu domain, cookie sesi tetap aman, dan rahasia hanya di VPS.
4. **Opsi C tidak disarankan.**

**Keputusan tim (Gian, paling lambat rapat atau Gerbang A):** A saja / A + Vercel staging / B setelah izin panitia. **Pertanyaan panitia baru (T-31, Ridho):** *"Bolehkah tampilan web di-hosting di Vercel (layanan hosting proprietary) sementara backend, data, dan seluruh panggilan API MAGMA berjalan di server kami sendiri dengan komponen open source?"*

### P8.4 Resep teknis tiap opsi

**Opsi A, VPS (Ubuntu 22.04/24.04):**
```bash
# 1. Paket dasar
sudo apt update && sudo apt install -y postgresql caddy git
# Node LTS dari nodejs.org atau nvm
# 2. Kode
git clone <repo-privat> /opt/caldera && cd /opt/caldera && git checkout v1.0.0
npm ci && npx prisma migrate deploy && npm run build
# 3. Rahasia
sudo mkdir -p /etc/caldera && sudo cp .env.example /etc/caldera/.env && sudo chmod 600 /etc/caldera/.env
# 4. systemd: caldera-web (npm start, port 3000) dan caldera-worker (npm run worker), Restart=always
# 5. Caddy: /etc/caddy/Caddyfile
#    caldera.example.id { reverse_proxy 127.0.0.1:3000 }
sudo systemctl enable --now caldera-web caldera-worker caddy
```
Rilis berikutnya: `git fetch --tags && git checkout v1.0.1 && npm ci && npx prisma migrate deploy && npm run build && sudo systemctl restart caldera-web caldera-worker`.

**Staging di Vercel (tanpa rahasia):**
- Hubungkan repo → Framework Next.js → Environment Variables hanya `NEXT_PUBLIC_PAKAI_MOCK=1` dan `NEXT_PUBLIC_LABEL_LINGKUNGAN=STAGING`.
- Tampilkan pita "STAGING · DATA CONTOH" di semua halaman.
- Tidak ada `MAGMA_*`, `SMS_*`, `TOKEN_ENC_KEY` di Vercel.

**Opsi B (hanya setelah izin panitia), `next.config` di Vercel:**
```js
// Saat API_UPSTREAM diisi, semua /api/* diteruskan ke VPS sebelum route lokal dipakai
async rewrites() {
  return process.env.API_UPSTREAM
    ? { beforeFiles: [{ source: '/api/:path*', destination: `${process.env.API_UPSTREAM}/api/:path*` }] }
    : [];
}
```
VPS menjalankan kode yang sama (API + worker) di `api.<domain>`. Webhook HP gateway diarahkan langsung ke `https://api.<domain>/api/sms/webhook`.

## P9. Metrik dampak (North Star)

**North Star:** **Persentase dusun yang mengumumkan kabar resmi dalam 10 menit** (dengan tanda terima, bukan anggapan).

| Metrik pendukung | Definisi | Target demo |
|---|---|---|
| Waktu semua dusun menjawab | Kejadian → dusun terakhir diterima atau ditandai diam | < 6 menit (12 dusun) |
| Dusun diam terdeteksi | Dusun lewat batas yang naik ke cadangan/BPBD | 100% |
| Keutuhan teks | SHA-256 di HP = dari API | 100% |
| Jangkauan rumah | (Saya sudah baca + isian manual) / jumlah rumah | Naik langsung di layar |
| Waktu bantuan sampai kabar | Dropping dicatat → titik ambil terlihat warga | < 5 menit |

**Klaim yang tidak boleh dibuat:** "menyelamatkan nyawa", "menurunkan korban", atau angka adopsi; demo hanya membuktikan alur bekerja dengan data sintetis.

## P10. Risiko utama (versi brief)

| Risiko | Mitigasi |
|---|---|
| Dianggap menafsir status gunung | Teks utuh, "urutan kirim", warna tanda terima bukan warna level, tanpa kata aman |
| Hosting/notifikasi dianggap proprietary | VPS + Web Push standar + SMS gateway open source; Vercel hanya setelah izin |
| SMS webhook gagal saat demo | Tombol web di halaman kepala dusun tetap mencatat tanda terima |
| Tidak ada erupsi saat penilaian | Mode Simulasi bertanggal asli, label SIMULASI di setiap layar |
| Data pribadi | Warga tanpa akun; nomor hanya kepala dusun/relawan; semua sintetis saat lomba |
| Lingkup tiga fase terlalu lebar | Gerbang A/B; pasca bisa turun ke tabel Colab + satu layar warga |

## P11. Positioning dan pitch

**Problem statement (English)**
> Official volcano warnings in Indonesia reach village chat groups, but no one knows whether each hamlet actually received and announced them, and after an eruption, aid often stalls behind closed roads.

**Solution statement (English)**
> CALDERA is an open-source web app that turns every official PVMBG warning into a tracked delivery: hamlet heads confirm by SMS, silent hamlets escalate automatically, residents confirm by link, and post-eruption aid is routed to points still reachable by open roads.

**Unique value proposition**
> Not another alert channel. A delivery receipt for the official one.

**Elevator pitch**
> Sending a warning is easy. Knowing it arrived is hard.
> CALDERA follows each official PVMBG message to every hamlet: an SMS the hamlet head answers with "YA", a script he reads from the mosque loudspeaker, a WhatsApp link residents tap to say "I've read it". Hamlets that stay silent turn purple on the BPBD map within six minutes. After the eruption, the same chain makes sure relief aid (food, clean water, medicine, blankets, tarps, masks) goes to places the open roads can still reach.

**Satu kalimat bahasa Indonesia**
**CALDERA memastikan kabar resmi PVMBG sampai dan diumumkan di setiap dusun, dan dusun yang diam langsung didatangi.**

**Tagline usulan (menunggu voting):** *From lesson to last meal, mapped hamlet by hamlet.*

## P12. Keputusan yang masih ditunggu dari tim (dari bagian ini)

| No | Keputusan | Pilihan | Saran dokumen | Kapan |
|---|---|---|---|---|
| 1 | Hosting produksi | A VPS / B hibrida Vercel + VPS / C Vercel saja | A; Vercel untuk staging | Rapat atau Gerbang A |
| 2 | Tanya panitia soal Vercel | Ya / tidak | Ya, tambahkan ke T-31 | Sabtu siang |
| 3 | APK pembungkus PWA | Tidak / Bubblewrap setelah Gerbang B | Tidak (PWA cukup) | Gerbang B |
| 4 | Tagline dan nama | Voting | - | Sebelum rekam video |
| 5 | Cakupan bantuan pasca | Sudah diputuskan Salf: semua bala bantuan, 8 kategori sebagai label, tanpa inventaris penuh | - | Selesai (12 Des) |

---

# BAGIAN Q. SKRIP VIDEO DEMO DAN PAKET PENGUMPULAN (TAMBAHAN)

> Pemilik: **Ridho** (naskah, rekam, sunting), dibantu **Salwa** (rekaman layar HP) dan **Gian** (cek kepatuhan sebelum unggah). Bagian ini menambah storyboard T-33 di Bagian E; storyboard lama tetap berlaku sebagai ringkasan.

## Q1. Apa kata peraturan (dicek dari PDF, 12 Des 2026)

| Hal | Isi peraturan | Status |
|---|---|---|
| Video | Peraturan bagian 6 butir 4: **"Video singkat demonstrasi aplikasi."** | **Durasi, format, resolusi, dan tempat unggah TIDAK disebut.** Tanyakan ke panitia (T-31, pertanyaan no. 8 di bawah). Sampai ada jawaban, pakai **target 3 menit 30 detik, maksimal 4 menit**, MP4 1080p |
| Cara/kanal kirim | Tidak disebut di PDF peraturan | Ikuti pengumuman panitia di kanal resmi; tanyakan kalau belum ada |
| Batas waktu | Peraturan 5.4: dikumpulkan **sebelum 14 Desember 2026** | Target kirim Minggu 13 Des pukul 20.00 WIB |
| Penilaian | Peraturan 7: berdasarkan hasil karya **dan/atau demonstrasi**; juri dapat mempertimbangkan **keamanan, keakuratan informasi, kemudahan penggunaan, dan manfaat** | Video harus menonjolkan kemudahan pakai dan keakuratan (teks utuh, atribusi) |
| Pencocokan data | Lampiran 8.6: panitia **mencocokkan status/tingkat aktivitas di aplikasi dengan data resmi MAGMA** | Video perlu satu adegan panel status **asli** (bukan simulasi) yang sama dengan MAGMA saat direkam |
| Logo | Lampiran 8.5: dilarang memakai logo PVMBG, Badan Geologi, Kementerian ESDM dengan kesan layanan resmi | Jangan ada logo itu di video, termasuk di slide dan tangkapan layar situs |
| AI | Lampiran 9: wajib mencantumkan asisten AI di dokumentasi; finalis wajib bisa menjelaskan setiap bagian kode | Sebut di README, **bukan** sebagai fitur produk di video |
| Finalis | Peraturan 8: finalis dihubungi 14 Des, presentasi dan demonstrasi (bisa daring dengan persetujuan panitia) | Siapkan juga demo langsung 15 Des (Q7) |

**Pertanyaan tambahan untuk panitia (T-31, no. 8):** *"Berapa durasi maksimal video demo, format apa, dan diunggah ke mana (tautan Drive/YouTube tidak publik/lainnya)? Apakah video harus tidak publik karena NDA?"*

## Q2. Prinsip video

1. **Satu cerita, satu dusun, tiga fase.** Penonton mengikuti Pak Darmo dan Yoga (fiktif) dari latihan sampai bantuan tiba.
2. **Tunjukkan, jangan ceritakan.** Setiap kalimat narasi harus punya bukti di layar pada detik yang sama.
3. **HP nyata di tangan.** Rekam SMS masuk di HP sungguhan (layar direkam), bukan mock. Ini bukti terkuat bahwa aplikasi jalan.
4. **Patuh terlihat.** Label SIMULASI, atribusi, dan "bukan kanal peringatan resmi PVMBG" harus terbaca di layar pada setiap adegan kejadian.
5. **Bahasa awam.** Tidak ada istilah "webhook", "polling", "SHA-256" di narasi utama; sebut hasilnya ("teksnya utuh, tidak berubah satu huruf pun").

## Q3. Skrip utama (target 3:30, maksimal 4:00)

Kolom **Narasi** siap dibaca apa adanya (± 130 kata per menit). Kolom **Layar** adalah apa yang harus terlihat. Kolom **Wajib terlihat** dicek Gian sebelum unggah.

### Adegan 0. Pembuka (0:00-0:20)

| Waktu | Layar | Narasi | Wajib terlihat |
|---|---|---|---|
| 0:00-0:06 | Layar hitam, teks putih muncul satu per satu: *"1 Desember 2021. Semeru."* | (hening, suara angin atau musik pelan) | Tanpa foto korban, tanpa logo instansi |
| 0:06-0:14 | Teks: *"Peringatan sudah beredar di grup WhatsApp. Banyak warga mengaku tidak menerimanya."* lalu *"Pertanyaannya bukan: sudah dikirim? Tapi: sudah sampai?"* | "Peringatan sudah dikirim. Tapi tidak ada yang tahu, apakah peringatan itu benar-benar sampai dan diumumkan di setiap dusun." | Sumber kecil di pojok (nama sumber publik) |
| 0:14-0:20 | Logo teks CALDERA (bukan logo instansi) + tagline | "Kami membuat CALDERA: tanda terima untuk setiap kabar resmi PVMBG, dari HP kepala dusun sampai rumah yang tidak punya HP." | "CALDERA bukan kanal peringatan resmi PVMBG" di bawah logo |

### Adegan 1. Masalah dan solusi dalam satu kalimat (0:20-0:35)

| Waktu | Layar | Narasi | Wajib terlihat |
|---|---|---|---|
| 0:20-0:35 | Animasi sederhana tiga ikon: **Pra · Saat · Pasca**. Di bawahnya rantai: kirim → terima → umumkan → dihitung → yang diam didatangi | "CALDERA menemani satu dusun di tiga fase. Sebelum erupsi, kepala dusun berlatih. Saat erupsi, setiap kabar resmi ditagih jawabannya. Setelah erupsi, bantuan diarahkan ke titik yang masih bisa dijangkau." | - |

### Adegan 2. Pra-bencana: latihan cara pakai (0:35-1:00)

| Waktu | Layar | Narasi | Wajib terlihat |
|---|---|---|---|
| 0:35-0:42 | Laptop: dasbor desa, tombol **Impor CSV**, 12 dusun muncul di tabel dan peta | "Admin desa memasukkan dua belas dusun beserta nomor kepala dusunnya. Semua data di video ini fiktif." | Tulisan "data contoh/fiktif" |
| 0:42-0:50 | HP Pak Darmo: membuka tautan undangan → kartu panduan 3 langkah → **Pasang aplikasi** → ikon CALDERA di layar utama | "Pak Darmo, kepala dusun, cukup membuka satu tautan. Tanpa kata sandi, tanpa unduh dari toko aplikasi. Panduan tiga langkah langsung muncul." | Ikon di layar utama |
| 0:50-1:00 | Laptop: tombol **Kirim SMS uji** → HP Pak Darmo: SMS "UJI [CALDERA] ..." → balas **YA** → dasbor: badge **Lulus**; satu dusun lain **Belum lulus** | "Lalu latihan: SMS uji masuk, Pak Darmo membalas YA, dan statusnya lulus. Dusun yang belum membalas langsung terlihat, sebelum bencana terjadi." | Awalan "UJI" di SMS |

### Adegan 3. Data resmi apa adanya (1:00-1:12)

| Waktu | Layar | Narasi | Wajib terlihat |
|---|---|---|---|
| 1:00-1:12 | Dasbor BPBD: **panel status resmi** dengan data asli saat rekaman (dari cache server) + atribusi lengkap; potong cepat ke situs MAGMA publik yang menampilkan status yang sama (tanpa logo di frame, atau logo diburamkan) | "CALDERA membaca data dari API MAGMA lewat server kami, lalu menampilkannya kata per kata. Kami tidak menafsir, tidak meramal, tidak mengubah status. Sumber dan waktunya selalu tertulis." | "Sumber: MAGMA Indonesia, PVMBG", jam pembaruan WIB, "bukan kanal peringatan resmi". **Tanpa token, tanpa respons mentah, tanpa logo** |

### Adegan 4. Saat bencana: rantai tanda terima (1:12-2:30)

| Waktu | Layar | Narasi | Wajib terlihat |
|---|---|---|---|
| 1:12-1:20 | Dasbor admin: tombol **Putar simulasi** → pita ungu tua di atas semua layar "SIMULASI, BUKAN STATUS RESMI · data asli 19 Nov 2025" | "Untuk demo, kami memutar ulang kejadian historis bertanggal asli. Semua layar dan pesan diberi label simulasi." | Pita SIMULASI |
| 1:20-1:30 | Peta Diam: 12 titik abu-abu → mulai berubah; HP Pak Darmo bergetar, SMS masuk berisi teks resmi utuh + "Balas YA KQ7M" | "Dalam satu menit, SMS berisi teks resmi utuh sampai ke HP kepala dusun. SMS biasa, jalan di HP murah tanpa paket data." | Awalan SIMULASI di SMS, atribusi di SMS |
| 1:30-1:38 | Pak Darmo mengetik **YA KQ7M** → kirim → peta: titiknya jadi **biru muda satu centang** | "Pak Darmo membalas YA. Di peta BPBD, dusunnya langsung berubah: sudah diterima." | Legenda "Warna ini status tanda terima, bukan status gunung" |
| 1:38-1:50 | HP: halaman kepala dusun, kotak teks resmi → potongan video tangan memegang mikrofon toa (tanpa wajah) | "Lalu ia membacakan teks resmi itu lewat toa masjid, untuk warga yang tidak punya HP." | Teks resmi utuh |
| 1:50-2:00 | HP: tombol **Bagikan ke grup WhatsApp** → WhatsApp terbuka dengan teks siap kirim → pilih grup "Dusun Contoh Satu (fiktif)" → kirim | "Dengan satu tombol, kabar yang sama diteruskan ke grup WhatsApp dusun, lengkap dengan tautan untuk warga. Tidak ada teks yang diketik ulang." | Nama grup fiktif, nomor anggota disembunyikan |
| 2:00-2:10 | HP kedua (Yoga): buka tautan dari grup → layar privasi → teks resmi + atribusi → tekan **Saya sudah baca** → dasbor: angka "rumah sudah membaca" naik | "Yoga, warga, membuka tautan itu dan menekan Saya sudah baca. Tanpa akun, tanpa nama, tanpa lokasi. Di dasbor, angka dusunnya naik." | Layar privasi, atribusi |
| 2:10-2:18 | HP Pak Darmo: balas **SUDAH KQ7M** + isian **6 rumah** warga tanpa HP → peta: **biru tua dua centang** | "Pak Darmo membalas SUDAH, artinya sudah diumumkan, dan mencatat enam rumah lansia yang ia datangi langsung." | Angka manual terpisah dari angka warga ber-HP |
| 2:18-2:30 | Peta: satu dusun tetap abu → timer menit 3 → HP cadangan menerima SMS eskalasi → menit 6 → titik **ungu dengan tanda seru** → daftar "Perlu ditelepon atau didatangi" → tekan **Petugas dikirim** | "Bagaimana dengan dusun yang diam? Di menit ketiga, pesan naik ke wakil kepala dusun. Di menit keenam, dusun itu berubah ungu, dan BPBD tahu persis ke mana harus mengirim petugas." | Timer menit terlihat; untuk video boleh dipercepat dan diberi teks "dipercepat" |

### Adegan 5. Pasca-bencana: bantuan sampai (2:30-3:10)

| Waktu | Layar | Narasi | Wajib terlihat |
|---|---|---|---|
| 2:30-2:40 | Dasbor BPBD: klik ruas jalan → form **sumber** + **waktu** wajib → ruas jadi garis putus-putus berlabel "Ditutup menurut BPBD (fiktif)" | "Setelah erupsi, jalan bisa putus. Petugas BPBD menandai ruas yang ditutup, dan sumbernya wajib diisi. CALDERA tidak pernah menutup jalan sendiri." | Badge SIMULASI, label sumber |
| 2:40-2:52 | Layar **3 opsi titik distribusi** berdampingan: angka "warga belum terlayani" besar; opsi C paling kecil → klik **Pilih opsi ini** | "Dari jaringan jalan OpenStreetMap, CALDERA membandingkan tiga pilihan titik distribusi dengan jumlah paket yang sama. Pilihan dengan titik cadangan di seberang jalan putus meninggalkan paling sedikit warga yang belum terlayani." | Atribusi OSM, kata "kandidat titik", **tanpa kata aman** |
| 2:52-3:00 | HP relawan: **Ambil lokasi saya** → centang **Pangan 80 · Air bersih 40 · Masker 30** → simpan | "Relawan mencatat bantuan yang diantar, bukan hanya pangan: air bersih, obat, selimut, terpal, sampai masker, lengkap dengan lokasi GPS HP." | Ikon kategori bantuan |
| 3:00-3:10 | HP Pak Darmo: **Bantuan sudah tiba** + jadwal → Bagikan ke grup → HP Yoga: **Titik ambil yang dikonfirmasi petugas desa**, jadwal, jam konfirmasi | "Begitu kepala dusun mengonfirmasi bantuan tiba, barulah warga melihat titik ambil, jadwal, dan jenis bantuan yang tersedia. Tidak ada kabar bantuan yang belum pasti." | Teks "titik ambil yang dikonfirmasi petugas desa" |

### Adegan 6. Kenapa bisa dipakai sungguhan + penutup (3:10-3:30)

| Waktu | Layar | Narasi | Wajib terlihat |
|---|---|---|---|
| 3:10-3:20 | Ringkasan metrik dari lini waktu demo: "12 dusun · semua menjawab atau ditandai dalam 6 menit · teks utuh 100% · bantuan sampai kabar < 5 menit"; ikon: SMS, WhatsApp yang sudah ada, toa, open source | "CALDERA memakai yang sudah ada di desa: SMS, grup WhatsApp, dan toa masjid. Seluruh komponennya open source, sehingga bisa dipelihara dan dikembangkan PVMBG dan BPBD." | Angka dari demo, bukan klaim dampak nyata |
| 3:20-3:30 | Logo teks CALDERA + tagline + nama tim + "CALDERA bukan kanal peringatan resmi PVMBG. Sumber data: MAGMA Indonesia, PVMBG." | "CALDERA. Bukan kanal peringatan baru, tapi tanda terima untuk kanal resmi. Supaya tidak ada lagi dusun yang diam tanpa diketahui." | Penafian + atribusi di frame terakhir |

**Total narasi:** sekitar 430 kata (± 3 menit 20 detik dibaca santai).

## Q4. Versi cadangan 60 detik

Dipakai kalau panitia membatasi 1 menit, untuk media sosial internal, atau pembuka presentasi finalis.

| Waktu | Layar | Narasi |
|---|---|---|
| 0:00-0:08 | Teks: *"Semeru, 2021. Peringatan dikirim. Sampaikah?"* | "Peringatan sudah dikirim. Tapi siapa yang tahu, peringatan itu sampai di setiap dusun?" |
| 0:08-0:15 | Logo CALDERA + penafian | "CALDERA memberi tanda terima untuk setiap kabar resmi PVMBG." |
| 0:15-0:30 | Pita SIMULASI → SMS masuk HP kepala dusun → balas YA → peta biru muda → Bagikan WhatsApp → SUDAH → biru tua | "Kepala dusun menerima SMS berisi teks resmi utuh, membalas YA, mengumumkan lewat toa dan grup WhatsApp, lalu membalas SUDAH." |
| 0:30-0:40 | Dusun diam → ungu → Petugas dikirim | "Dusun yang diam naik ke wakil kepala dusun, lalu berubah ungu di peta BPBD dalam enam menit." |
| 0:40-0:52 | 3 opsi titik → titik ambil di HP warga | "Setelah erupsi, bala bantuan, dari pangan, air bersih, obat, sampai terpal dan masker, diarahkan ke titik yang masih bisa dijangkau jalan terbuka, dan warga melihat titik ambil yang sudah dikonfirmasi." |
| 0:52-1:00 | Logo + penafian + atribusi | "CALDERA. Bukan kanal baru, tapi tanda terima untuk kanal resmi." |

## Q5. Persiapan rekaman (Ridho + Salwa)

### Q5.1 Perangkat dan akun

| Siapkan | Detail |
|---|---|
| HP A "Pak Darmo" | Android, nomor tim terdaftar sebagai R4 DSN01, PWA terpasang, mode jangan ganggu aktif, notifikasi lain dimatikan, jam di status bar terlihat |
| HP B "Yoga" | HP apa saja, anggota grup WhatsApp demo |
| HP C "Mas Yudi" (cadangan) | Nomor tim terdaftar sebagai R5 DSN02 |
| HP D gateway | HP Android dengan SMS Gateway for Android, pulsa cukup, tidak ikut direkam |
| Laptop | Dasbor BPBD (akun R2 fiktif) di jendela besar, zoom peramban 110-125%, bookmark bar disembunyikan |
| Grup WhatsApp | "Dusun Contoh Satu (fiktif)", berisi HP A dan HP B saja |
| Data | 12 dusun sintetis, skenario `semeru-2025-11-19`, ruas S1, `opsi_titik.csv`, akun R1/R2/R3/R6 fiktif |
| Batas eskalasi | Untuk rekaman boleh diturunkan (mis. 1 dan 2 menit) **dan diberi teks "dipercepat untuk video"**; kembalikan ke 3 dan 6 setelahnya |

### Q5.2 Urutan klik (satu kali jalan, ±12 menit nyata)

1. Reset DB demo ke kondisi awal (`npm run seed`), hapus kejadian lama.
2. Laptop: login R3 → `/desa` → Impor CSV → Kirim SMS uji ke DSN01 dan DSN02.
3. HP A: balas `YA`. HP C: **jangan** balas (supaya ada "belum lulus").
4. Laptop: logout → login R2 → `/bpbd` → rekam panel status resmi (data asli).
5. Login R1 → `/admin` → Putar simulasi `semeru-2025-11-19`.
6. HP A: SMS masuk → balas `YA KQ7M` (kode sesuai yang muncul) → buka tautan → baca teks resmi → Bagikan ke WhatsApp → kirim ke grup.
7. HP B: buka tautan dari grup → Saya sudah baca → Saya sudah di titik kumpul.
8. HP A: balas `SUDAH KQ7M` → Isian warga tanpa HP = 6.
9. Tunggu eskalasi DSN02 → HP C menerima SMS cadangan (jangan balas) → dusun ungu → laptop: Petugas dikirim.
10. Laptop R2: `/bpbd/ruas` → tutup ruas S1 (sumber "BPBD Kab. Contoh (fiktif)") → `/bpbd/opsi` → S1 → Pilih opsi C.
11. HP relawan (boleh HP B dengan akun R6): `/relawan/dropping` → Ambil lokasi saya → centang Pangan 80, Air bersih 40, Masker 30 → simpan.
12. HP A: Bantuan sudah tiba → jadwal → Bagikan. HP B: buka Kabar Warga → Titik ambil.

Rekam **seluruh jalan sekaligus** (layar laptop dengan OBS Studio, layar HP dengan perekam bawaan), lalu potong sesuai skrip. Rekam narasi terpisah di ruangan sunyi.

### Q5.3 Jangan pernah tampil di video

- Logo PVMBG, Badan Geologi, Kementerian ESDM (termasuk favicon atau header situs MAGMA; buramkan kalau terpaksa).
- Token, App ID, Secret Key, isi `.env`, terminal yang mencetak variabel, tab DevTools jaringan dengan respons API mentah.
- Dokumentasi API MAGMA atau isi tab NDA.
- Nomor HP asli anggota tim (buramkan di SMS, WhatsApp, dasbor desa), nama grup WhatsApp asli.
- Wajah warga atau orang yang tidak setuju direkam.
- Kata "aman", "zona bahaya", "AI-powered", "pertama di Indonesia", klaim "menyelamatkan nyawa".
- Warna hijau/kuning/oranye/merah sebagai status tanda terima.
- Adegan kejadian tanpa pita SIMULASI.

### Q5.4 Teknis sunting

- 1080p, 30 fps, MP4 (H.264 + AAC). Teks layar minimal setinggi 4% frame supaya terbaca di laptop juri.
- Subtitle bahasa Indonesia ditanam (burn-in) atau berkas `.srt`; juri mungkin menonton tanpa suara.
- Musik: hanya yang berlisensi bebas pakai dan dicatat sumbernya di README.
- Alat sunting open source: Shotcut atau Kdenlive; perekam laptop: OBS Studio.
- Unggah sebagai **tidak publik/terbatas** sesuai NDA; uji tautan dari akun lain sebelum dikirim.

## Q6. Paket pengumpulan: semua yang harus dikirim (gabungan Peraturan 6 dan checklist A13)

Ridho memegang daftar ini; tiap butir punya pemilik dan bukti. Gian menandatangani sebelum Alifian mengirim (T-38).

| No | Deliverable | Wajib menurut | Bentuk akhir | Pemilik | Bukti siap | Butir A13 |
|---|---|---|---|---|---|---|
| D1 | **Kode sumber lengkap** (jalan, bisa dibangun, bisa dikembangkan) | Peraturan 6.1 | Repo privat + akses untuk panitia; tag `v1.0.0` | Acan | Klon bersih di laptop lain berhasil mengikuti README | 1, 7, 10, 11 |
| D2 | **Aplikasi yang bisa didemokan** | Peraturan 6.2; Lampiran 7.1 | URL HTTPS + akun demo fiktif (R1, R2, R3, R6) + tautan kepala dusun dan warga contoh | Alifian | Dibuka dari HP di jaringan lain, gembok valid | 2, 8, 9 |
| D3 | **Dokumentasi singkat** | Peraturan 6.3 | `README.md` dengan 7 subjudul wajib (nama dan deskripsi, masalah, fitur dan cara kerja, pemanfaatan API MAGMA, teknologi, instalasi/penggunaan, tautan repo) + bagian AI, NDA, keterbatasan (G1) | Ridho | Tujuh subjudul ada, dibaca orang luar tim | 3, 12, 16 |
| D4 | **Video singkat demonstrasi** | Peraturan 6.4 | MP4 3:30 (maks 4:00, kecuali panitia menentukan lain) + tautan tidak publik; versi 60 detik sebagai cadangan | Ridho | Checklist Q5.3 lulus, ditonton Gian | 4, 15 |
| D5 | **Daftar komponen dan dependensi** (nama, versi, sumber, lisensi; library, framework, SDK, dataset OSM, API eksternal) | Peraturan 6.5; Lampiran 10.7 | `docs/KOMPONEN.md` + tabel di README | Acan | Cocok dengan `package.json` dan `notebooks/requirements.txt` | 5, 17 |
| D6 | **Hasil audit dependensi** | Lampiran 7.2 | `docs/audit/npm-audit.txt`, `pip-audit.txt` (+ `gitleaks.txt`) | Acan | Berkas ada, dirujuk README | 6, 7 |
| D7 | **Daftar asisten AI + kegunaannya** | Lampiran 9 | `docs/AI.md` + bagian README | Ridho | Semua anggota sudah mengisi | 16 |
| D8 | **`.env.example`** tanpa nilai rahasia | Lampiran 2.5, 7.1 | Berkas di akar repo | Acan | `gitleaks` bersih | 7 |
| D9 | **Bukti kepatuhan tampilan** (atribusi, teks utuh, status sesuai MAGMA, tanpa logo, cache berlabel) | Lampiran 8 | `docs/KEPATUHAN.md` + tangkapan layar | Gian | Dicek dengan data MAGMA saat itu | 12, 13, 14, 15 |
| D10 | **Bukti kirim** | Peraturan 5.4 | Tangkapan layar formulir/kanal panitia + jam kirim | Alifian | Disimpan di grup sebelum 14 Des 00.00 WIB | 19 |
| D11 | Prosedur kredensial bocor diketahui semua | Lampiran 2.7 | Bagian di `docs/RUNBOOK.md` | Acan | Dibacakan di rapat | 20 |
| D12 | (Persiapan finalis) Deck presentasi + demo langsung | Peraturan 8.4 | Slide 8-10 halaman + skenario demo 5 menit | Ridho + Gian | Latihan sekali sebelum 15 Des | - |
| D13 | (Kepatuhan NDA) Repo dan video tidak publik, data orang sintetis | NDA | Pengaturan akses dicek | Gian | Tautan diuji dari akun luar | 18 |

**Belum disebut di PDF, harus ditanyakan atau dipantau:** kanal/formulir pengumpulan, format video dan durasi, apakah perlu deck saat pengumpulan awal (PDF hanya menyebut presentasi untuk finalis).

## Q7. Bonus: kerangka presentasi finalis (15 Des, kalau lolos)

| Menit | Isi | Siapa |
|---|---|---|
| 0-1 | Video 60 detik (Q4) | Ridho memutar |
| 1-3 | Masalah + solusi (Semeru 2021, Lewotobi 2024), satu kalimat CALDERA | Gian |
| 3-8 | **Demo langsung** jalur Saat bencana dengan HP nyata (urutan klik Q5.2 langkah 5-9) | Salwa (HP), Alifian (dasbor) |
| 8-10 | Integrasi API MAGMA + kepatuhan (atribusi, teks utuh, tidak menafsir, kuota) | Acan |
| 10-12 | Keberlanjutan: biaya, open source, peta jalan (Toa ESP32, Bluetooth, hitung ulang rute) | Ridho |
| 12+ | Tanya jawab: siapkan jawaban "jelaskan bagian kode ini" (Lampiran 9) per pemilik tugas | Semua |

---

# BAGIAN R. SETUP REPO GITHUB OLEH SALWA (TAMBAHAN, T-00)

> Keputusan 12 Des: **Salwa (Salf) yang membuat dan mengelola repo GitHub.** Acan tetap membuat kerangka kode (T-01) dan mem-push-nya ke repo yang sudah disiapkan Salwa. Bagian ini menambah, bukan mengganti, T-01.

## R1. Pembagian Salwa dan Acan

| Langkah | Salwa (T-00, ±45 menit) | Acan (T-01) |
|---|---|---|
| Buat repo privat | ✓ | |
| Undang anggota + atur hak | ✓ | |
| Isi awal: README singkat, `.gitignore`, `.env.example` kosong, `AGENTS.md`, `CLAUDE.md` | ✓ (berkas dokumen) | |
| Kerangka Next.js, Prisma, worker, skrip npm | | ✓ (push lewat cabang + PR) |
| Lindungi `main` | ✓ | |
| Templat PR dan isu | ✓ | |
| Tag rilis `v0.1.0-gerbang-a` dst. | Gian menandai, Salwa membantu | |
| Hubungkan ke hosting (kalau tim memilih Vercel untuk staging, P8.3) | ✓ (pemilik repo yang menghubungkan) | |
| Beri akses baca ke panitia saat pengumpulan | ✓ (bersama Alifian di T-38) | |

## R2. Checklist langkah Salwa

**1. Buat repo**
- [ ] github.com → **New repository** → nama `caldera` (atau sesuai voting) → **Private** → centang *Add a README* → `.gitignore` template **Node** → lisensi: **tunda dulu** (lisensi dipilih tim; ingat hak ekonomi karya berpindah ke PVMBG menurut peraturan, jadi tanyakan ke panitia sebelum memasang lisensi open source untuk kode kita sendiri).
- [ ] Pemilik repo: akun pribadi Salwa, atau organisasi GitHub tim kalau mau. Akun pribadi lebih cepat.

**2. Undang anggota** (Settings → Collaborators)
- [ ] Gian, Acan, Alifian, Ridho dengan peran **Write**. Kalau repo di organisasi: Gian = **Maintain**, yang lain **Write**.
- [ ] Jangan mengundang siapa pun di luar tim. Panitia diberi akses **Read** saat pengumpulan (T-38).

**3. Isi awal (commit pertama Salwa)**
- [ ] `.gitignore` ditambah baris berikut:
  ```gitignore
  .env
  .env.*
  !.env.example
  data/privat/
  data/cache/
  *.sqlite
  *.db
  wireguard/
  *.conf
  ```
- [ ] `.env.example` berisi daftar variabel B4 **tanpa nilai**.
- [ ] `AGENTS.md` = salinan Bagian B dokumen ini; `CLAUDE.md` berisi `Baca AGENTS.md`.
- [ ] `README.md` sementara: nama, satu kalimat, "repo privat, NDA, jangan dibagikan".
- [ ] `docs/` berisi `KOMPONEN.md`, `AI.md`, `KEPUTUSAN.md` kosong berjudul.
- [ ] `.github/pull_request_template.md`:
  ```markdown
  ## Tugas
  T-xx: ...
  ## Kriteria penerimaan yang diuji (orang lain yang menguji)
  - [ ] ...
  ## Tangkapan layar (untuk UI)
  ## Dependensi baru + lisensi
  ## Asisten AI yang dipakai (untuk docs/AI.md)
  ## Cek
  - [ ] Tidak ada .env, token, nomor HP asli, respons asli API MAGMA
  - [ ] Atribusi + label SIMULASI tampil (kalau ada data MAGMA)
  ```

**4. Lindungi `main`** (Settings → Branches / Rules)
- [ ] Wajib lewat pull request, minimal **1 persetujuan**, larang *force push* dan hapus cabang.
- [ ] **Catatan biaya:** menurut dokumentasi GitHub, *protected branches* di **repo privat** hanya tersedia di paket **GitHub Pro, Team, atau Enterprise** (gratis hanya untuk repo publik). Mahasiswa bisa mendapat GitHub Pro lewat GitHub Education. Kalau tidak ada Pro, pakai **aturan tim**: tidak ada yang push langsung ke `main`, semua lewat PR, Salwa yang menekan Merge setelah ada satu persetujuan.

**5. Cegah rahasia ikut ter-commit**
- [ ] Minta semua anggota memasang pemeriksa sebelum commit: `gitleaks protect --staged` (lewat *pre-commit hook*, dipasang Acan di T-01).
- [ ] Kalau rahasia sempat ter-push: **jangan cuma dihapus di commit berikutnya**. Ganti (rotasi) rahasianya, bersihkan riwayat, dan **lapor panitia segera** kalau itu kredensial MAGMA (Lampiran 2.7).

**6. Alur kerja harian**
- [ ] Cabang `nama/T-xx-singkat` → PR → 1 persetujuan → *squash merge*.
- [ ] Label isu: `wajib`, `sebaiknya`, `bisa`, `bug`, `ubah-kontrak`, plus label nama orang.
- [ ] (Opsional) GitHub Projects papan kanban berisi T-00..T-44.

**7. Saat pengumpulan**
- [ ] Tag `v1.0.0` dibuat Gian.
- [ ] Undang akun panitia sebagai **Read** (atau ikuti cara yang diminta panitia).
- [ ] Pastikan repo tetap **Private** (NDA).

## R3. Baris tugas tambahan

| ID | Tugas | Fitur | Prio | Pemilik | Dibantu | Jam | Mulai setelah | Blok |
|---|---|---|---|---|---|---|---|---|
| T-00 | Buat repo privat, undang tim, lindungi `main`, isi awal (.gitignore, .env.example, AGENTS.md, templat PR), hubungkan hosting staging kalau dipilih | SYS | Wajib | Salwa | Acan | 0,75 | - | Sab, segera |

Beban Salwa menjadi sekitar 20,25 jam Wajib. Kalau terlalu padat, T-19 (layar panduan) bisa dibantu Ridho.

---

# BAGIAN S. PENYELARASAN FASE PASCA DENGAN STOK SEBERANG (TAB GIAN) (TAMBAHAN)

> Dicek terhadap tab **gian** (STOK SEBERANG) di dokumen riset tim pada 12 Des siang. Fase pasca CALDERA = **logistik bala bantuan**, yang berasal dari STOK SEBERANG. Bagian ini mendata **istilah yang berbeda** dan **usulan penyelarasan**. Tidak ada isi lain yang dihapus; keputusan akhir di Gian.

## S1. Inti STOK SEBERANG menurut Gian (ringkas)

- WebGIS untuk BPBD dan desa: **di mana dan berapa banyak stok darurat perlu ditempatkan sebelum akses jalan terputus**.
- Masukan: rekomendasi/VAR MAGMA, WMS MAGMA, jaringan jalan, status penutupan ruas dari sumber berwenang, kebutuhan per permukiman, gudang, kandidat titik cadangan, jumlah stok, **kapasitas penyimpanan**.
- Proses: ruas tutup dikeluarkan dari jaringan → hitung permukiman yang masih terhubung ke tiap titik stok → bandingkan alokasi dengan total paket sama → **pilih rencana berdasarkan warga belum terlayani pada skenario terburuk**.
- Keluaran petugas: paket per titik, permukiman terlayani, kekurangan paket. Keluaran warga: titik ambil, jadwal, **status distribusi**, waktu konfirmasi terakhir, setelah dikonfirmasi petugas desa.
- MAGMA: VAR utuh dengan sumber, waktu, **identitas versi**; **rilis baru menandai rencana terkait untuk ditinjau ulang**.
- Bukti: Lewotobi Laki-laki Nov 2024, BPBD Provinsi NTT melaporkan bantuan logistik untuk **1.589 warga** (sumber BPBD NTT dan BNPB); dua studi (jaringan transportasi saat erupsi, optimasi penempatan stok darurat).
- Lingkup MVP Gian: 1 koridor, 2 skenario penutupan, **1 jenis paket pangan**, 3 opsi penempatan. Peta jalan: beberapa jenis kebutuhan, kapasitas, waktu tempuh. Catatan akhir: "integrate ke whatsapp".

## S2. Tabel istilah: dokumen ini vs tab Gian

| Hal | Di dokumen ini (sebelum bagian S) | Di tab Gian | Status | Usulan penyelarasan |
|---|---|---|---|---|
| Nama fase/modul | Pasca-bencana (Access) | STOK SEBERANG | Cocok (sudah disebut asalnya) | Sebut di layar BPBD: "Logistik bantuan (STOK SEBERANG)" |
| Isi bantuan | **Bala bantuan, 8 kategori sebagai label** (keputusan Salf 12 Des) | Stok **pangan**, 1 jenis paket | **Beda** | Ikut keputusan Salf: semua bala bantuan. Analisis jarak tetap memakai "paket bantuan gabungan", jadi metode Gian tidak berubah. Gian perlu memperbarui judul tabnya ("Stok Pangan" → "Stok Bantuan") kalau setuju |
| **Waktu keputusan** | Fokus **setelah** erupsi: ruas ditutup → pilih titik distribusi → dropping | Fokus **sebelum** akses terputus: penempatan stok di titik cadangan selagi koridor masih bisa dipakai | **Beda penting** | Pakai keduanya dalam satu cerita: **(1) Siaga**: saat ada rilis/VAR baru, BPBD membandingkan opsi penempatan stok untuk skenario penutupan (metode Gian); **(2) Pasca**: ruas benar-benar ditutup → rencana yang dipilih dijalankan, dropping dicatat, desa konfirmasi, warga diberi tahu. Narasi video Adegan 5 cukup diberi kalimat "rencana ini bisa disiapkan sebelum jalan putus" |
| Titik | "Kandidat titik distribusi", "titik ambil" | "Gudang pusat", "titik cadangan", "titik stok", "titik ambil" | Sebagian beda | Pakai istilah Gian untuk perencanaan (**gudang pusat**, **titik cadangan**) dan istilah dokumen ini untuk warga (**titik ambil yang dikonfirmasi petugas desa**) |
| 3 opsi | A = 2 titik di pusat koridor, B = 3 titik tersebar, C = B + 1 titik cadangan; contoh 600 paket | Contoh: semua di gudang pusat vs sebagian (180) di titik cadangan + sisanya (120) di gudang; total **300 paket**; 240 → 60 warga belum terlayani | **Beda** | Usul ikut Gian: **A = semua di gudang pusat (pembanding)**, **B = sebagian di satu titik cadangan**, **C = dibagi ke dua titik cadangan + gudang**. Total paket demo **300** supaya angka di video sama dengan ilustrasi Gian |
| Satuan kebutuhan | **1 paket per rumah** (T-21, G6) | **1 paket per warga** | **Beda** | Pilih satu. Usul: **per warga** (ikut Gian, cocok dengan angka "warga belum terlayani"); jumlah warga per dusun = jumlah rumah × rata-rata anggota rumah tangga (asumsi tertulis). Kalau tetap per rumah, ganti label layar menjadi "rumah belum terlayani" |
| Aturan memilih rencana | Bandingkan per skenario (S1 atau S2) | Pilih berdasarkan **skenario terburuk** | Beda kecil | Tambahkan di layar 3 opsi baris "Belum terlayani pada skenario terburuk" dan tandai opsi dengan angka terkecil sebagai "paling kecil kekurangannya" (bukan "paling aman") |
| Status distribusi di halaman warga | Titik ambil + jadwal + jam konfirmasi + jenis bantuan | + **status distribusi** | Kurang di dokumen ini | Tambah field `statusDistribusi`: `DISIAPKAN`, `TERSEDIA`, `HABIS`, `SELESAI` (diisi petugas desa/kepala dusun) |
| Kapasitas penyimpanan | Tidak ada | Masukan model | Kurang | Simpan sebagai kolom opsional `kapasitasPaket` pada kandidat titik di `kandidat_titik.geojson`; tidak wajib untuk MVP |
| Versi rilis MAGMA | PASCA-07 menyimpan teks rilis utuh, sumber, waktu (Sebaiknya) | + identitas versi; **rilis baru menandai rencana untuk ditinjau** | Kurang | Tambah ke T-43: simpan `idRilis`/waktu terbit; saat worker melihat VAR baru untuk gunung yang sama, rencana aktif diberi badge "Ada rilis baru, mohon tinjau" (tanpa mengubah rencana otomatis) |
| Sumber status jalan | BPBD atau pengelola jalan, wajib diisi | Sama | Cocok | - |
| Warga memilih desa/dusun | Tautan per dusun (`/w/[kodeDusun]`) | Warga memilih desa atau dusun | Beda kecil | Tambah halaman `/w` berisi daftar dusun (pilih dusun) untuk yang datang dari poster atau tautan umum |
| WhatsApp | wa.me tanpa API | "integrate ke whatsapp" (catatan) | Cocok kalau maksudnya wa.me | Konfirmasi ke Gian bahwa yang dimaksud tombol Bagikan wa.me, bukan WhatsApp API (butuh izin panitia) |
| Bukti kasus | Lewotobi 2024 disebut, angka belum ada | 1.589 warga, sumber BPBD NTT + BNPB | Kurang | Pakai angka dan sumber Gian di README, slide, dan pembuka Adegan 5 video |
| Indikator | Waktu bantuan sampai kabar < 5 menit | Warga belum terlayani, kekurangan paket per permukiman, waktu sampai paket tersedia | Sebagian | Tambah "warga belum terlayani (skenario terburuk)" ke metrik A11 saat demo |

## S3. Perubahan kecil yang diusulkan (menunggu persetujuan Gian, tidak mengubah lingkup)

| No | Usulan | Berdampak ke | Pemilik |
|---|---|---|---|
| 1 | 3 opsi mengikuti pola Gian (gudang pusat / 1 titik cadangan / 2 titik cadangan), total 300 paket | T-21, T-23, video Adegan 5 | Gian |
| 2 | Satuan kebutuhan **per warga** (atau label "rumah" konsisten kalau tetap per rumah) | T-03, T-21, T-23, G6 | Gian |
| 3 | Baris "skenario terburuk" di layar 3 opsi | T-23 | Gian, Alifian |
| 4 | Field `statusDistribusi` di titik ambil | B5 `/api/warga`, B6 Dropping, T-25, T-26 | Acan, Salwa |
| 5 | Badge "Ada rilis baru, mohon tinjau" pada rencana | T-43 (Sebaiknya) | Acan |
| 6 | Halaman pilih dusun `/w` | T-15 | Salwa |
| 7 | Cerita "Siaga → Pasca" di narasi video dan README | T-33, T-35 | Ridho |
| 8 | Judul tab Gian menyebut "bantuan", bukan hanya "pangan" | Tab gian | Gian |

**Contoh kontrak tambahan (kalau usulan 4 disetujui):**
```json
"titikAmbil": [ { "id": "dr_01", "nama": "Titik ambil yang dikonfirmasi petugas desa: Balai Dusun A (fiktif)",
  "jadwal": "Senin 14 Des, 09.00-12.00 WIB", "jenisBantuan": ["PANGAN", "AIR_BERSIH", "MASKER"],
  "statusDistribusi": "TERSEDIA", "dikonfirmasiPada": "2026-12-12T15:10:00+07:00" } ]
```

## S4. Sumber dari tab Gian (untuk README dan slide)

- BPBD Provinsi NTT, warga Desa Lewotobi terisolir menerima bantuan: https://bpbd.nttprov.go.id/terisolir-akibat-erupsi-masyarakat-desa-lewotobi-terima-bantuan-dari-pemprov-ntt-dan-bnpb/
- BNPB, bantuan bagi warga desa terisolir Lewotobi: https://www.bnpb.go.id/index.php/berita/bnpb-salurkan-bantuan-bagi-warga-desa-terisolir-lewotobi
- Studi jaringan transportasi saat erupsi: https://doi.org/10.1080/00288306.2025.2461522
- Studi optimasi penempatan stok darurat: https://doi.org/10.1016/j.cor.2024.106607

---

# BAGIAN T. GAMBARAN UI/UX, DESIGN TOKENS, DAN DAFTAR KOMPONEN (TAMBAHAN, 12 DES)

**Untuk:** Salwa (front-end), Alifian dan Gian (dasbor BPBD, opsi titik), Ridho (video). Bagian ini **menambah**, tidak mengganti, aturan di D2, D4, dan A8.

## T1. Prototipe yang bisa diklik

- **Kanvas desain (buka di claude.ai, tekan Play di tiap layar):** https://claude.ai/artifact/KuTht5fdcCQvQZsKGTsFrk
- **Sumber HTML tiap layar:** `/mnt/project-files/caldera/uiux/project/*.dc.html` (gaya inline, mudah disalin ke komponen React/Tailwind). Berkas ini format kanvas, jadi dibuka lewat tautan di atas; markup dan warnanya tetap bisa dibaca langsung.
- Semua nama, dusun, nomor, angka, dan teks resmi di prototipe **fiktif**. Kotak teks resmi berisi penanda "[teks resmi utuh, fiktif]", bukan teks PVMBG asli.

| Kode | Layar | Rute aplikasi | Fitur | Pemilik |
|---|---|---|---|---|
| K1 | SMS masuk + balas YA | (HP, SMS) | SAAT-06 | Alifian/Acan |
| K2 | Panduan 3 langkah | `/k/[token]` (pertama kali) | PRA-03 | Salwa + Ridho |
| K3 | Halaman kepala dusun | `/k/[token]` | PRA-02, SAAT-06 | Salwa |
| K4 | Naskah Toa | `/k/[token]/toa` | SAAT-07 | Salwa |
| K5 | Bagikan ke grup WhatsApp | komponen di `/k/[token]` | SAAT-08 | Salwa |
| K6 | Warga tanpa HP | `/k/[token]/isian` | SAAT-10 | Salwa |
| W1 | Layar privasi | `/w/[kodeDusun]` (sekali) | SAAT-09 | Salwa |
| W2 | Kabar Warga + Titik Ambil | `/w/[kodeDusun]` | SAAT-09, PASCA-06 | Salwa |
| B1 | Dasbor BPBD: Peta Diam | `/bpbd` | SAAT-11, 12, 13 | Alifian + Gian |
| D1 | Dasbor desa: impor + SMS uji | `/desa` | PRA-01, PRA-04 | Gian + Alifian |
| P1 | Status ruas jalan | `/bpbd/ruas` | PASCA-01 | Alifian |
| P2 | Perbandingan 3 opsi titik | `/bpbd/opsi` | PASCA-03 | Gian + Alifian |
| P3 | Geotag dropping (8 kategori) | `/relawan/dropping` | PASCA-04 | Salwa |
| P4 | Bantuan sudah tiba + jadwal | `/k/[token]`, `/desa` | PASCA-05 | Salwa |

**Pola alur yang dipakai di semua layar HP:** satu layar = satu tindakan utama (tombol hitam penuh). Tindakan kedua berupa tombol putih bergaris. Tombol yang belum boleh ditekan (mis. "Sudah saya umumkan" sebelum "Saya sudah terima") tampil redup, bukan disembunyikan, supaya kepala dusun tahu urutannya.

## T2. Design tokens

> **Revisi 12 Des (desain "Kertas Kawung", sudah diterapkan).** Tabel dan aturan di T2 serta baris `BannerSimulasi` di T3, T4, dan prompt tugas lama **tidak berlaku lagi**. Acuan yang berlaku adalah `src/app/globals.css`:
> - Warna hangat (kertas, kopi, krem) untuk merek. Warna dingin (abu, biru muda, biru tua, ungu) **hanya** untuk status tanda terima. Tetap tanpa hijau, kuning, oranye, atau merah.
> - Huruf Young Serif, Plus Jakarta Sans, dan JetBrains Mono di-host sendiri (`public/fonts/`, lisensi OFL).
> - Maskot Kenti (`public/kenti/`) tidak pernah menggambarkan status gunung.
> - Tidak ada pita SIMULASI; asal data ditulis di awal atribusi ("Replay data historis 19 Nov 2025"). Storyboard video di Q perlu disesuaikan.

Gaya: netral dan tegas (hitam di atas putih), supaya warna hanya dipakai untuk status tanda terima. Tidak ada warna merek yang bisa tertukar dengan warna status gunung.

**Warna dasar**

| Token | Nilai | Dipakai untuk |
|---|---|---|
| `--c-tinta` | `#111827` | Teks utama, tombol utama, garis kotak teks resmi |
| `--c-tinta-2` | `#374151` | Teks bantu, label (kontras ≥ 7:1 di putih) |
| `--c-garis` | `#D1D5DB` | Garis kartu, pembatas |
| `--c-latar` | `#F9FAFB` (HP), `#F3F4F6` (dasbor) | Latar halaman |
| `--c-permukaan` | `#FFFFFF` | Kartu, kotak teks resmi |
| `--c-simulasi` | `#1F2937` | Pita SIMULASI (teks putih). **Bukan ungu**, supaya tidak tertukar dengan status DIAM |
| `--c-fokus` | `#2563EB` | Cincin fokus keyboard (outline 3 px) |

**Warna status tanda terima** (hanya untuk Peta Diam, badge, lini waktu; selalu bersama ikon dan teks)

| Status | Token | Nilai | Ikon | Teks di atasnya |
|---|---|---|---|---|
| BELUM_DIKIRIM | `--c-belum` | `#9CA3AF` | ○ | `#111827` |
| DITERIMA | `--c-diterima` | `#60A5FA` | ✓ | `#0B1F44` |
| DIUMUMKAN | `--c-diumumkan` | `#1E3A8A` | ✓✓ | `#FFFFFF` |
| DIAM | `--c-diam` | `#7C3AED` | ! | `#FFFFFF` |

Dilarang untuk status apa pun: hijau, kuning, oranye, merah. Ruas jalan tutup = garis putus-putus `#1F2937`, bukan merah. Badge "Belum lulus" SMS uji = latar `#EDE9FE` teks `#5B21B6`; "Lulus" = `#1E3A8A` teks putih.

**Tipografi** (font Inter, cadangan `system-ui, Arial, sans-serif`)

| Token | Ukuran / tinggi baris | Dipakai untuk |
|---|---|---|
| `--t-kecil` | 13 px / 1.45 | Atribusi, label huruf besar, catatan |
| `--t-isi` | 16 px / 1.5 | Teks biasa (minimum di HP) |
| `--t-isi-besar` | 18 px / 1.55 | Teks resmi di halaman kepala dusun dan warga |
| `--t-tombol` | 19 px, tebal 700 | Tombol utama HP |
| `--t-judul` | 20–28 px, tebal 700 | Nama dusun, judul layar |
| `--t-toa` | 32 / 40 / 48 px, line-height 1.5 | Naskah Toa (3 tingkat "Perbesar huruf") |
| `--t-angka` | 30–40 px, tebal 800 | Metrik dasbor, angka isian |

**Jarak, ukuran, sudut**

| Token | Nilai |
|---|---|
| Skala jarak | 4, 8, 12, 16, 20, 24, 32 px |
| Jarak antartombol | ≥ 12 px |
| Tinggi tombol utama HP | 60 px (minimum 56); tombol −/+ isian 72 px |
| Target sentuh minimum | 44 × 44 px |
| Sudut | kartu dan tombol 12 px; input 8–10 px; chip 999 px |
| Lebar konten HP | penuh, padding 16 px; dasbor max ±1.440 px, panel kanan ≥ 340 px |

## T3. Daftar komponen (nama untuk `src/components/`)

| Komponen | Props utama | Aturan |
|---|---|---|
| `<BannerSimulasi tanggalAsliData />` | `simulasi: boolean`, `tanggalAsliData` | Pita penuh paling atas, teks persis "SIMULASI, BUKAN STATUS RESMI · data asli tanggal {…}" |
| `<Atribusi atribusi />` | `waktuData`, `segar` | "Sumber: MAGMA Indonesia, PVMBG · {HH.MM} WIB · CALDERA bukan kanal peringatan resmi PVMBG"; `segar=false` → badge "Data terakhir pukul …, belum diperbarui" |
| `<KotakTeksResmi teks />` | `teks`, `sha256?` | Judul "Teks resmi PVMBG (tidak diubah)", garis 2 px tinta, `white-space: pre-wrap`, default terbuka |
| `<TombolBesar varian>` | `varian: 'utama' \| 'kedua'`, `disabled`, `ikon?` | Lebar penuh, tinggi 60 px, ikon + kata kerja ("Saya sudah terima") |
| `<KartuStatusSaya status />` | `BELUM \| DITERIMA \| DIUMUMKAN` | Lingkaran 52 px berikon + kalimat + jam |
| `<TombolBagikanWa teks />` | `teks` | Pratinjau "Ini yang akan dikirim ke grup", wa.me, `navigator.share`, "Salin teks" kalau URL > 2.000 karakter |
| `<IsianAngka max />` | `nilai`, `max`, `onSimpan` | Tombol −/+ 72 px, input angka besar, "Tersimpan pukul …" |
| `<PanduanTigaLangkah peran />` | `'kades' \| 'warga'` | 3 kartu, indikator garis, Lanjut/Kembali/Selesai, kartu "Tambahkan ke layar utama" |
| `<PenandaStatusTandaTerima status />` | 4 status | Warna + ikon + label; dipakai di peta, tabel, lini waktu |
| `<LegendaPetaDiam />` | - | Selalu tampil di peta: "Warna ini status tanda terima, bukan status gunung" |
| `<PetaLeaflet />` | GeoJSON, fungsi gaya | Leaflet biasa (tanpa react-leaflet), atribusi "© OpenStreetMap contributors" |
| `<KartuMetrik label nilai catatan? />` | - | Angka 30 px tebal |
| `<DaftarPerluDidatangi />` | daftar dusun DIAM | Garis ungu, tombol "Petugas dikirim" → berubah jadi "Petugas dikirim {jam}" |
| `<PanelStatusResmi />` | data `/api/status` | Status dan VAR apa adanya + `Atribusi`, tanpa warna level |
| `<FormRuasJalan />` | ruas terpilih | Tutup/Buka, sumber dan waktu wajib, catatan opsional |
| `<KartuOpsiTitik opsi />` | data opsi A/B/C | Peta kecil, "warga belum terlayani" angka besar, tabel kekurangan paket, "Pilih opsi ini" |
| `<PilihKategoriBantuan />` | 8 kode A7.4 | Kartu berikon bisa dicentang, −/+ jumlah paket, LAINNYA munculkan keterangan ≤ 50 karakter, total otomatis |
| `<ChipKategori kode />` | kode kategori | Label + (opsional) jumlah; warga hanya melihat label tanpa angka |
| `<KartuBantuanTiba />` | dropping | "Bantuan sudah tiba" → jadwal (hari, mulai, selesai) → pratinjau + Bagikan ke WhatsApp |

## T4. Catatan desain yang perlu disepakati tim

1. **Pita SIMULASI abu tua, bukan ungu.** Skrip video Q3 menyebut "pita ungu tua"; di prototipe diganti abu tua karena ungu sudah berarti DIAM di Peta Diam. Ridho cukup menyesuaikan kalimat di storyboard.
2. **Peta di prototipe digambar tangan.** Di aplikasi pakai ubin OSM lewat `PetaLeaflet`; posisi dan nama dusun dari data sintetis T-03.
3. **Kalau tim mau Figma:** kanvas ini bisa dijadikan acuan untuk Figma setelah build jalan. Untuk tenggat Minggu, implementasi langsung dari prototipe ini lebih cepat.

---

# BAGIAN U. REVISI 12 DES SORE: PEMBAGIAN KERJA BARU DAN ATURAN DOKUMENTASI API

> Ditulis Sabtu 12 Des sekitar pukul 15.00 WIB atas permintaan Salf. Bagian ini **mengubah** pemilik T-01 dan T-02 serta menambah jadwal baru; tabel lama tetap ada sebagai riwayat, dan baris yang berubah sudah diberi tanda "revisi 12 Des".

## U1. Pembagian kerja baru

**Keputusan Salf:** Salwa mengerjakan **setup awal** (repo GitHub, kerangka front-end dan backend) supaya bisa langsung mengerjakan front-end sekarang. **Acan menyempurnakan dan melanjutkan backend** setelah kerangka di-push.

| Tugas | Sebelum | Sesudah revisi | Catatan |
|---|---|---|---|
| T-00 Repo GitHub | Salwa | Salwa | Bagian R |
| T-01 Kerangka Next.js + Prisma + worker kosong + `.env.example` | Acan | **Salwa** (Acan meninjau) | Pakai prompt agen T-01 di Bagian C |
| T-02 Data contoh JSON (mock) + skema Zod | Acan | **Salwa** (Acan meninjau kontrak) | Mock = bahan front-end, jadi paling efisien dipegang Salwa |
| T-04 Klien MAGMA, T-05 polling, T-06 kejadian, T-09 SMS, T-10 eskalasi, T-27 audit, T-36 audit dependensi | Acan | Acan | **Mulai setelah kerangka Salwa di-push** (dependensi baru: T-01 Salwa) |
| T-11 bagian server (token undangan) | Acan | Acan | Sementara itu Salwa memakai mock `kades.json` |

**Dependensi baru:** `T-00 → T-01 (Salwa) → push ke main → T-04, T-05, T-06 (Acan)`. Selama menunggu, Acan bisa: membaca dokumentasi Postman, mencocokkan kuota (A15.1), menulis `prisma/schema.prisma` di cabang sendiri berdasarkan B6, dan menyiapkan `lib/magma/client.ts` dengan tes mock.

**Urutan kerja Salwa supaya front-end jalan sekarang:**
1. T-00 repo (±45 menit).
2. T-01 kerangka **minimal**: Next.js + TS + struktur folder B3 + `worker/index.ts` kosong + `prisma/schema.prisma` dari B6 + `.env.example`. **Push secepatnya** (target ≤ 1,5 jam) supaya Acan bisa mulai; kerapian bisa disusulkan Acan.
3. T-02 mock JSON dari B5 + saklar `NEXT_PUBLIC_PAKAI_MOCK=1`.
4. T-16 komponen atribusi → T-11 halaman kepala dusun → T-12, T-13, T-14 → T-15 Kabar Warga (semua dari mock).

## U2. Beban jam setelah revisi

| Anggota | Jam Wajib sebelum | Jam Wajib sesudah | Perubahan |
|---|---|---|---|
| Gian | 18 | 18 | - |
| Salwa | 19,5 | **±23,25** | + T-00 (0,75), T-01 (2), T-02 (1) |
| Acan | 17,5 | **±14,5** | − T-01, T-02; ringan di awal, padat Sabtu malam |
| Alifian | 19,5 | 19,5 | - |
| Ridho | 12,5 | 12,5 | - |

**Usulan penyeimbangan (Gian memutuskan):** Salwa sekarang paling padat. Pindahkan **T-24 Geotag dropping (2 jam)** dan **T-14 Isian warga tanpa HP (1,5 jam)** ke Acan, karena keduanya sederhana (satu form + satu route) dan Acan punya sisa ±3 jam. Hasilnya Salwa ±19,75, Acan ±18. Kalau disetujui, tandai di tabel tugas A12.2.

## U3. Jadwal baru Sabtu sore sampai Minggu (usulan, Gian memutuskan)

Gerbang A semula pukul 15.00 dan tidak mungkin tercapai karena setup baru dimulai sekarang. Usulan:

| Waktu (WIB) | Gian | Salwa | Acan | Alifian | Ridho |
|---|---|---|---|---|---|
| Sab 15.00-16.30 | T-03 data dusun | **T-00 repo, T-01 kerangka minimal, push** | Baca Postman, cek kuota, draf `schema.prisma` + `client.ts` di cabang | T-08 HP gateway, T-29 VPS awal | T-31 panitia (+ pertanyaan 7 dan 8), T-32 riset |
| Sab 16.30-19.00 | T-07 skenario simulasi, mulai T-21 | T-02 mock, T-16 atribusi, T-11 halaman kepala dusun | T-04 klien MAGMA, T-05 polling | T-17 login + hak akses | T-33 naskah video |
| **Sab 20.00** | **Gerbang A (baru):** kejadian simulasi → halaman kepala dusun → tombol Sudah terima mengubah data | | | | |
| Sab 19.00-23.30 | T-21 Colab | T-12, T-13, T-14, T-15 | T-06 kejadian, T-07 tombol putar, token undangan, T-09 SMS | T-18 Peta Diam + panel status | Konten panduan T-19 |
| Min 00.00-07.00 | Istirahat | Istirahat | Istirahat | Istirahat | Istirahat |
| Min 07.00-10.00 | T-23 layar 3 opsi | T-24, T-25, T-26 layar pasca (atau ke Acan, U2) | T-10 eskalasi, T-27 audit | T-20 SMS uji, T-22 ruas, T-28 validasi | README T-35 |
| **Min 10.00** | **Gerbang B (baru):** semua Wajib saat bencana daring HTTPS | | | | |
| Min 10.00-14.00 | T-30 uji E2E | T-19 layar panduan, perbaikan | Perbaikan bug | T-29 deploy final | Rekam bahan video |
| **Min 14.00** | **Kunci fitur (baru)** | | | | |
| Min 14.00-19.00 | T-37 kepatuhan | Rekam layar HP | T-36 audit + komponen | Uji pasang dari nol | T-34 sunting video, T-35 README |
| **Min 20.00** | **Kirim** (T-38); cadangan sampai 23.59 | | | | |

Konsekuensi: semua fitur **Sebaiknya** (Web Push, WMS KRB, foto, latihan, persetujuan rencana) kemungkinan besar **batal**; fokus Wajib saja.

## U4. Aturan dokumentasi API: dicek ulang terhadap Peraturan dan NDA

Salf berpendapat dokumentasi API boleh dibaca (termasuk oleh coding agent) dan yang dilarang hanya API key. Hasil cek dokumen asli:

| Dokumen | Bunyi yang relevan | Artinya |
|---|---|---|
| Peraturan bagian 10 butir 3 | Peserta dilarang **"menyebarluaskan kredensial atau informasi akses yang diberikan panitia"** | Yang dilarang tegas: kredensial dan informasi akses |
| Lampiran 2.4 | **"Kredensial akses dan token akses bersifat rahasia dan hanya boleh digunakan oleh anggota tim"** | App ID, Secret Key, token = rahasia |
| Lampiran 2.5 | Secret Key dan token **dilarang dicantumkan di kode sumber, repositori publik, maupun kode sisi klien** | Simpan di `.env` server saja |
| Lampiran 9 | Peserta **boleh memakai asisten AI**, wajib dicantumkan di dokumentasi | Coding agent sah dipakai |
| NDA pasal 6 ayat 1 | **"Kecuali dinyatakan 'Informasi Publik' secara tertulis oleh PIHAK PERTAMA, seluruh informasi yang diungkapkan dianggap Informasi Rahasia."** | NDA lebih luas dari Peraturan: secara default semua info dari PVMBG = rahasia |
| NDA pasal 4 ayat 2-3 | Dilarang **mengungkapkan Informasi Rahasia kepada pihak mana pun** tanpa persetujuan tertulis; hanya boleh dipakai untuk tujuan lomba | Memakai untuk lomba boleh; membagikan ke pihak lain tidak |
| NDA pasal 8 huruf a-b | **Bukan** Informasi Rahasia: informasi yang **sudah diketahui publik** sebelum NDA atau menjadi publik tanpa pelanggaran | Dokumentasi Postman yang dipublikasikan di tautan publik (berlabel Public, dibagikan sebelum NDA) masuk kategori ini |

**Kesimpulan:**
- **Salf benar menurut Peraturan:** yang tegas dilarang adalah kredensial dan token. Dokumentasi Postman yang **dipublikasikan panitia lewat tautan publik** termasuk informasi publik (NDA pasal 8), jadi **boleh dibaca anggota dan coding agent** untuk keperluan lomba.
- **Tetap hati-hati karena NDA pasal 6:** **respons data asli** dari server MAGMA, materi yang hanya dibagikan setelah NDA (mis. nama layer WMS, catatan privat dari panitia), dan apa pun yang tidak dinyatakan publik sebaiknya **tidak ditempel ke prompt layanan AI dan tidak di-commit**. Pakai contoh fiktif atau bentuk respons yang tertulis di dokumentasi publik.
- **Tidak berubah:** App ID, Secret Key, token, isi `.env` tidak boleh masuk prompt, repo, chat, dokumen, atau video. Kalau bocor, lapor panitia (Lampiran 2.7; NDA pasal 6 ayat 2: lapor tertulis dalam 2×24 jam).
- **Supaya aman 100%:** pertanyaan panitia no. 5 diperluas menjadi *"Apakah dokumentasi API (Postman) boleh dibagikan di dalam tim dan dibaca asisten AI yang kami pakai?"*

**Yang sudah diperbarui di dokumen ini:** cara memakai dokumen (butir 3), A9.1, aturan keras B8 no. 2, catatan NDA di T-04, dan pernyataan di G10. Aturan B8 lain (no. 1, 3-12) tetap.

---

# BAGIAN V. STATUS PENGERJAAN DAN SERAH TERIMA KE ACAN (SABTU 12 DES MALAM)

> Ditulis setelah Salwa (dengan bantuan asisten AI, tercatat di `docs/AI.md`) mengerjakan hampir seluruh kode di `main`. Bagian ini adalah **sumber kebenaran status**; kalau tabel tugas di A12.2 atau Bagian C/D/E berbeda, Bagian V yang menang untuk keadaan kode. Rincian tambahan ada di repo: `docs/STATUS.md`, `docs/PILOT.md`, `docs/KEAMANAN.md`, `docs/SMS.md`, `docs/KEPUTUSAN.md`.

## V1. Ringkasan

- Repo `salfyea/caldera`, cabang `main` berisi kerangka Next.js + Prisma + worker, semua layar Salwa (T-11..T-16, T-19, T-24..T-26), seluruh backend yang dijalankan lokal (login, kejadian, SMS, eskalasi, kades/warga, peta diam, ruas, dropping), dasbor BPBD/desa/admin, tes otomatis (18 lulus), build produksi lulus.
- **Integrasi MAGMA asli sudah terbukti jalan** (login 1x, token tersimpan terenkripsi, tiga endpoint masuk cache, kuota 7 panggilan). Pemetaan ke teks kejadian baru dari field resmi, belum teks VAR kata per kata (lihat V5).
- **Belum ada** (butuh manusia/perangkat): SMS ke HP nyata, VPS + HTTPS, Colab asli, teks resmi simulasi asli, README final, video, checklist A13, pengaturan akses GitHub.
- **Pilot diganti:** demo kini **Desa Sumberwuluh, Kec. Candipuro, Kab. Lumajang**, replay Semeru **19 November 2025** (bukan 1 Des 2021). Data tetap sintetis. Rincian dan sumber: `docs/PILOT.md`. Kesediaan BPBD/desa untuk pilot **belum dikonfirmasi**; jangan diklaim.

## V2. Status per tugas

Legenda: **Selesai** = kode ada dan lolos uji otomatis atau uji manual lokal; **Sebagian** = ada tapi ada bagian yang butuh orang/perangkat lain; **Belum**.

| ID | Tugas | Status | Catatan untuk yang melanjutkan |
|---|---|---|---|
| T-00 | Repo + isi awal | Selesai (kode) | **Manual di GitHub:** undang Gian/Acan/Alifian/Ridho, pastikan Private, lindungi `main` (butuh GitHub Pro; kalau tidak, aturan tim), label isu |
| T-01 | Kerangka | Selesai | DB lokal SQLite (V3) |
| T-02 | Mock + Zod | Selesai | `src/mocks/`, `src/lib/schema/index.ts`, saklar `NEXT_PUBLIC_PAKAI_MOCK` |
| T-03 | 12 dusun sintetis + impor | Sebagian | `data/sintetis/*.csv` + `npm run seed` jalan. Koordinat **bukan** dari OSM, nomor kontak **palsu** (+62800...). Ganti dengan HP tim sebelum uji SMS. Belum ada UI impor CSV (hanya seed) |
| T-04 | Klien MAGMA | Selesai | Terverifikasi ke API asli. Login query-param (bukan body) |
| T-05 | Polling, cache, kuota | Sebagian | Jalan di worker. Belum ada tes simulasi 24 jam (< 3.000 panggilan); panel `/admin` menampilkan pemakaian |
| T-06 | Pembentuk kejadian | Selesai | Anti-ganda, SHA-256, kode 4 huruf, diuji |
| T-07 | Mode Simulasi | Sebagian | Route + tombol "Putar simulasi" jalan. **Teks resmi skenario masih placeholder** (Gian) |
| T-08 | HP gateway | Sebagian | `gateway.ts` + route webhook selesai. **Belum diuji dengan HP/gateway nyata** |
| T-09 | Logika SMS | Selesai | Diuji di mode simulasi |
| T-10 | Eskalasi | Selesai | Diuji dengan jam palsu: menit 3 cadangan sekali, menit 6 DIAM |
| T-11..T-16 | Layar kepala dusun, Toa, Bagikan WA, isian, Kabar Warga PWA, atribusi | Selesai | Diuji di browser: halaman kepala dusun, layar privasi, peta dropping. Layar lain terkompilasi dan terhubung ke API yang diuji lewat curl |
| T-17 | Login + hak akses | Selesai | Argon2id, sesi HMAC 8 jam, middleware per rute |
| T-18 | Peta Diam + panel status | Selesai | `/bpbd`. Panel status menampilkan ringkasan dari field resmi; VAR kata per kata belum |
| T-19 | Panduan 3 langkah | Sebagian | Komponen selesai; **teks dan gambar sementara** (Ridho: `src/content/panduan.ts`, `public/panduan/`) |
| T-20 | SMS uji | Selesai | Tombol di `/desa`; lulus bila balas YA dalam 5 menit |
| T-21 | Notebook Colab | **Kerangka saja** | `notebooks/pasca_jaringan_jalan.ipynb` belum dijalankan (Gian) |
| T-22 | Status ruas | Selesai | `/bpbd/ruas`, ruas contoh `data/gis/ruas.geojson` (geometri contoh, bukan OSM) |
| T-23 | Layar 3 opsi | Sebagian | `/bpbd/opsi` jalan, tapi membaca `data/gis/opsi_titik_S1/S2.json` yang **angkanya placeholder**, bukan hasil Colab |
| T-24..T-26 | Dropping, bantuan tiba, titik ambil | Selesai | Titik ambil tersembunyi sampai dikonfirmasi (diuji) |
| T-27 | Log audit | Sebagian | `catatAudit()` dipanggil di route yang mengubah data, kecuali logout, baca warga, dan webhook SMS. **Halaman `/admin/log` belum dibuat** |
| T-28 | Validasi + batas laju | Sebagian | Zod di route yang menerima body. `rateLimit` **baru** di login, webhook SMS, `/api/kades/*`, `/api/warga/*`, dan pengiriman SMS per nomor; route dasbor (butuh login) belum dibatasi. Tabel di `docs/KEAMANAN.md`. Perlu audit manual oleh orang lain |
| T-29 | Deploy VPS HTTPS | **Belum** | Alifian |
| T-30 | Uji E2E | Sebagian | Alur utama diuji lewat curl/vitest lokal; belum diuji oleh orang lain dan di HP |
| T-31..T-35 | Panitia, riset, naskah video, video, README | **Belum** | Ridho (README ada versi singkat) |
| T-36 | Audit + komponen | Sebagian | `docs/audit/npm-audit.txt` (5 high + 1 moderate, transitif), `docs/KOMPONEN.md`. **`gitleaks` belum dijalankan** |
| T-37, T-38 | Kepatuhan, kirim | **Belum** | Gian, Alifian |
| T-39..T-44 | Sebaiknya/Bisa | Tidak dikerjakan | Sesuai aturan prioritas |

## V3. Perubahan keputusan teknis (berbeda dari teks lama di dokumen ini)

1. **SQLite untuk lokal/demo.** `prisma/schema.prisma` memakai `provider = "sqlite"` supaya semua orang bisa menjalankan tanpa Postgres. Untuk produksi ganti ke `postgresql` + `DATABASE_URL`. Migrasi **tidak** di-commit; pakai `npx prisma db push`. Acan memutuskan jadi Postgres atau tetap SQLite di VPS.
2. **Model dan field tambahan:** `Lini` (lini waktu kejadian + SMS tak dikenal + SMS simulasi), `Dropping.nama`, `Dropping.statusDistribusi` (usulan S3 no. 4), `Eskalasi.petugasDikirim`. `DroppingReq.nama` opsional.
3. **Endpoint tambahan di luar A9.3:** `GET /api/auth/saya`, `GET /api/desa/dusun`, `GET /api/dropping` (daftar), `GET /api/peta-diam/aktif` (alias kejadian terbaru), `GET /api/sms/simulasi`, `POST /api/simulasi/balas`, `POST /api/undangan` (buat tautan 7 hari), `GET /api/admin/kuota`, `GET /api/kejadian`.
4. **SMS punya dua mode** (`SMS_MODE`): `simulasi` (bawaan; tidak ada SMS keluar; pesan disimpan dan tampil di **Kotak SMS simulasi** pada halaman Peta Diam, lengkap dengan tombol "Balas YA/SUDAH" yang melewati jalur parsing yang sama dengan webhook) dan `gateway` (SMS Gateway for Android). Balasan simulasi otomatis dimatikan saat mode `gateway`. Alasan: SMS terasa "tidak dipakai" di demo kalau tidak kelihatan; sekarang seluruh alur bisa didemokan tanpa HP. Peran SMS tetap: **hanya** ke kepala dusun/cadangan/relawan; warga lewat wa.me.
5. **Login MAGMA memakai query param** (`?app_id=&secret_key=`), token di field `token`, masa berlaku mengikuti langganan (`days_remaining`), bukan interval tetap. Jalur v2 bawaan: `/api/v2/volcano/list/status-date`, `/api/v2/volcano/ven/latest`, `/api/v2/volcano/var/{kode}` (bisa ditimpa `MAGMA_PATH_*`).
6. **Nama variabel `.env`:** kode membaca `MAGMA_APP_ID`, `MAGMA_SECRET_KEY`, `MAGMA_BASE_URL` (diisi alamat dasar **sampai `/data`**, tanpa `/api/...`), dan menerima `APP_ID`/`APP_SECRET`/`SECRET_KEY`/`secret_key` sebagai cadangan. `MAGMA_GUNUNG_DEMO=Semeru` (dicocokkan dengan nama di status-date), `MAGMA_KODE_GUNUNG=SMR`. Skrip `npm run worker` dan `npm run seed` memuat `.env` (`--env-file`) dan memakai `--conditions react-server` supaya `import "server-only"` tidak melempar galat di luar Next.
7. **Pemetaan respons MAGMA** (`src/lib/magma/ekstrak.ts`): teks kejadian dari status-date = `"{nama}: Level {level} ({status}), berlaku sejak {tanggal}"`; dari ven/latest = `"Letusan {nama}, {waktu lokal} {zona}"` (hanya bila gunungnya = gunung demo). Disusun dari field resmi tanpa tafsir. Kejadian baru hanya terbentuk saat **jawaban berubah** dibanding cache sebelumnya (poll pertama tidak membuat kejadian).
8. **Status warna Peta Diam:** dusun yang sudah dikirimi SMS tapi belum menjawab (sebelum menit 6) tetap abu-abu "Belum dikirim"; ungu hanya setelah tahap 3. Kalau tim ingin status "menunggu" tersendiri, itu perubahan kontrak.
9. **Skenario simulasi** kini `data/simulasi/semeru-2025-11-19.json`; tombol "Putar simulasi" membuat kejadian baru tiap ditekan (supaya bisa diulang saat demo).
10. **Titik kumpul** sementara = koordinat dusun (sintetis) sampai ada data resmi BPBD.
11. **Batas laju di memori** (satu proses). Kalau web dijalankan lebih dari satu proses, pindahkan ke penyimpanan bersama.

## V4. Menjalankan lokal

```
npm i
cp .env.example .env     # isi SESSION_SECRET (32+ karakter), TOKEN_ENC_KEY (32 byte base64), SMS_WEBHOOK_SECRET, DATABASE_URL=file:./dev.db
npx prisma db push && npx prisma generate
npm run seed             # 12 dusun, kontak, 4 akun; sandi akun diacak lalu ditulis ke data/privat/akun-seed.txt (diabaikan git)
npm run dev              # web
npm run worker           # worker: polling MAGMA + eskalasi (butuh kredensial MAGMA di .env; tanpa itu hanya eskalasi yang jalan)
npm test                 # 18 tes (DB uji terpisah prisma/test.db)
```
Akun demo: `admin@contoh.id` (R1), `rina.bpbd@contoh.id` (R2), `anwar.desa@contoh.id` (R3), `siti.relawan@contoh.id` (R6). Demo cepat: login R2 → `/bpbd` → Putar simulasi → Kirim SMS ke dusun → buka Kotak SMS simulasi → Balas YA/SUDAH → warna Peta Diam berubah; buat tautan undangan di `/desa` untuk membuka `/k/{token}`.

## V5. Daftar kerja berikutnya

**Acan (backend):**
1. Tinjau PR-less merge di `main` (tidak ada PR; semua langsung `main` atas permintaan Salf). Baca `src/lib/magma/*`, `src/lib/sms/*`, `src/lib/eskalasi.ts`, `worker/index.ts`.
2. **Petakan teks resmi kata per kata**: tambah pemanggilan detail Laporan Khusus (`/api/v2/press-release/:route`) atau VAR (`/api/v2/volcano/var/:code/:noticenumber`) supaya kejadian ACTUAL memuat teks rekomendasi apa adanya (A8 no. 1), bukan ringkasan field. Hati-hati menambah panggilan: hitung ulang kuota (A9.1) dan cache.
3. CAP feed (`/api/public/cap/feed`, XML Atom) belum dipakai sebagai pemicu kejadian (SAAT-03); `my-location` per dusun (label KRB, `diAreaCap`) belum diisi: kolom itu masih placeholder di CSV.
4. Putuskan Postgres vs SQLite untuk VPS; kalau Postgres, ubah provider dan jalankan `db push`/migrasi.
5. Tes kuota 24 jam (jam dipercepat), halaman `/admin/log`, audit route (T-28) oleh orang lain.
6. Pasang `gitleaks protect --staged` sebagai pre-commit hook; jalankan `gitleaks detect` atas riwayat penuh.
7. Pertimbangkan `npm audit fix` yang aman (lihat `docs/audit/npm-audit.txt`; semua transitif, perbaikan butuh `--force`).

**Alifian:** pasang SMS Gateway for Android, uji `SMS_MODE=gateway` dan webhook HTTPS, catat jumlah bagian SMS untuk teks resmi terpanjang (A15.1); deploy VPS (T-29), unit systemd web + worker; uji pasang dari nol; kemas dan kirim (T-38).

**Gian:** salin **teks resmi 19 Nov 2025 apa adanya** ke `data/simulasi/semeru-2025-11-19.json`; jalankan notebook Colab (T-21) dan timpa `data/gis/opsi_titik_S1.json`/`S2.json` (format = skema `OpsiTitikRes`); ganti koordinat dusun dengan koordinat OSM; uji E2E (T-30) dan kepatuhan (T-37).

**Ridho:** isi `src/content/panduan.ts` + gambar `public/panduan/`; README (T-35) memakai `docs/PILOT.md` dan `docs/STATUS.md`; naskah dan video (Bagian Q) dengan adegan pilot Sumberwuluh; tanyakan ke panitia soal pertanyaan A15.3 yang belum dijawab.

**Salwa:** atur GitHub (undang tim, proteksi `main`, label); uji tampilan di HP Android murah (Kabar Warga mode pesawat, Naskah Toa 32 px); konfirmasi ke BPBD/desa soal kesediaan pilot.

## V6. Hal yang perlu diwaspadai

- **Kredensial MAGMA:** App ID + Secret Key sempat tertempel di chat. Aturan tidak berubah: jangan di chat, repo, dokumen, atau prompt AI. Kredensial berlaku sampai 14 Des 2026 07.00 WIB. Login dibatasi 1x/jam; token disimpan dan dipakai ulang (jangan menghapus baris `TokenMagma` tanpa perlu).
- `.env`, `prisma/*.db`, `data/privat/` diabaikan git. Saat `.env` diisi manual, pastikan formatnya `NAMA=nilai` (pernah ada baris yang namanya berisi seluruh URL login).
- `server-only`: modul `src/lib/magma/**`, `sms/**`, `auth/**`, `db.ts`, `domain.ts`, `http.ts` tidak boleh di-import dari komponen klien.
- Teks resmi tidak boleh di-trim/diubah di jalur mana pun (A8 no. 1). Untuk tampilan memakai `white-space: pre-wrap`.
- Tidak ada klaim "AI-powered" di aplikasi; penggunaan asisten AI dicatat di `docs/AI.md` (wajib lomba).
- Mock (`src/mocks/`) dan skema Zod harus tetap sama bentuknya; `npm test` memeriksanya.
