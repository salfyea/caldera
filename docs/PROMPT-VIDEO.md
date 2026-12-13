# Prompt video CALDERA (salin mulai dari garis di bawah)

---

Kamu motion designer sekaligus programmer Remotion. Buat video demo **3D motion graphics** untuk **CALDERA**, lomba **MAGMA API Hack 2026**. Saya pengguna Indonesia, santai, mau jawaban ringkas dan jujur. Batas kirim **14 Des 2026 00.00 WIB**.

## 0. Prioritas

1. **Hasil utama: video penuh ±5:45, minimal 5:00** (bagian 8). Jangan dipendekkan di bawah 5:00.
2. Render per bab (satu berkas per bab), baru disambung. Kalau satu bab salah, cukup render ulang bab itu.
3. Cek preview 540p tiap bab sebelum render 1080p.
4. Laporkan perkiraan waktu sebelum mulai. Kalau tidak akan selesai sebelum batas kirim, bilang sekarang; potongan darurat ada di bagian 9.

## 1. Baca dulu

- `D:\hackaton\MASTER-CONTEXT-CALDERA.md` (fakta, fitur dan statusnya, batasan klaim)
- `D:\hackaton\caldera\AGENTS.md` (aturan wajib)
- `D:\hackaton\caldera\docs\VIDEO.md`
- Slide tim: PDF `Salinan dari Rev-Pitch Deck_...pdf` di folder `caldera` (cocokkan klaimnya dengan master context)
- Tangkapan layar: `D:\hackaton\ss-caldera\sesudah\`. Tampilan web berubah sejak itu, jadi potret ulang dari https://caldera-tau.vercel.app bila sempat.
- Acuan teknik (video lomba sebelumnya): `D:\hackaton\arkav\motion\` dan `D:\hackaton\arkav\SCRIPT_MOTION_V5.md`. **Pakai tekniknya saja** (kamera terbang 3D, tipografi kinetik, wipe, pill, caption). Jangan bawa merek, warna, maskot, footage, atau data Pandu.

Kerjakan di folder baru `D:\hackaton\video-caldera\`, di luar repo.

## 2. Hasil yang diminta

- 1920×1080, 30 fps, MP4 H.264, audio AAC, sekitar -16 LUFS.
- Bahasa Indonesia untuk narasi, teks layar, dan subtitle.
- Gerak di hampir setiap detik: tidak ada layar diam lebih dari 2 detik. Satu beat tiap 0,6 detik (musik ±96 BPM), potongan jatuh di beat.
- Identitas tim: tulis **"Boboiboy Magma Mahu Tampil"** saja. Tanpa nama anggota, tanpa foto, tanpa karakter kartun apa pun selain maskot Kenti.
- Keluaran: `preview_540p.mp4`, `CALDERA_penuh.mp4`, `subtitle.srt`, `KREDIT.md` (sumber musik, SFX, data, lisensi).

## 3. Aturan yang tidak boleh dilanggar

1. Hanya klaim berstatus **Jalan** di master context yang boleh tampil sebagai jadi. Bluetooth = **"PROTOTIPE · belum diuji di lapangan"**. Usulan titik bantuan = **"SIMULASI · 600 rumah sintetis · keputusan di BPBD"**. SMS dan email = simulasi. Label terbaca minimal 3 detik.
2. Dilarang: "menyelamatkan nyawa", "menurunkan korban", angka pengguna, "AI-powered", kata "aman" untuk tempat atau jalur, angka jangkauan Bluetooth, angka biaya.
3. CALDERA **bukan** kanal peringatan resmi. Tulis itu di end card.
4. Teks resmi PVMBG tidak boleh diubah, diringkas, atau dikarang. Tampilkan lewat tangkapan layar aplikasi.
5. Status gunung **tidak** dipetakan ke warna, radius, atau zona. Tidak ada lingkaran bahaya buatan sendiri. Status tanda terima tidak memakai hijau, kuning, oranye, atau merah.
6. Tanpa logo PVMBG, Badan Geologi, atau ESDM.
7. Tanpa `.env`, token, kunci, terminal, halaman login panitia, nomor HP asli, atau isi `data/privat`. Jangan panggil API MAGMA untuk membuat video.
8. Gunung 3D adalah ilustrasi: beri tulisan kecil "Ilustrasi, bukan peta bahaya". Peta memakai OpenStreetMap: cantumkan "© OpenStreetMap contributors".
9. Musik, SFX, dan font harus berlisensi bebas pakai; catat di `KREDIT.md`.

## 4. Identitas visual

| Peran | Warna |
|---|---|
| Latar terang | kertas `#f8f3ea`, krem `#fbf1e1`, pasir `#eaddc8` |
| Latar gelap | arang `#241c17`, kopi tekan `#1e140d` |
| Utama | kopi `#3d2b1f`, tanah `#8a6649` |
| Status dusun | belum `#a8a096`, terima `#c8955f`, diumumkan `#3d2b1f`, **diam `#8e2a5e`** (satu-satunya aksen mencolok) |

- Font: **Plus Jakarta Sans** 800 untuk judul (110-180 px, maksimal 6 kata per beat), **JetBrains Mono** untuk jam, kode, endpoint. Berkas ada di `public/fonts/`.
- Logo: `public/logo.svg` / `public/logo-caldera-hd.png` (wajah **Kenti** bercaping di kotak cokelat membulat). Pose maskot: `public/kenti/*.svg` (melambai, toa, waspada, menunggu, tanda-terima, bantuan, senang).
- Status selalu memakai ikon dan teks, bukan warna saja.

## 5. Dunia 3D (benang merah seluruh video)

Satu diorama low-poly yang sama dipakai dari awal sampai akhir, kameranya terus terbang (`@remotion/three`):

- Gunung low-poly krem-cokelat dengan kepulan abu netral dari partikel. Tanpa lava merah.
- Jalan desa dari `public/rute/jalan.json` (data OSM sekitar Sumberwuluh), diekstrusi tipis, bergaris tanah.
- 12 gugus rumah = 12 dusun (nama diambil dari demo; semuanya fiktif). Tiap gugus punya tiang penanda yang bisa berubah status.
- Pohon kecil instanced, balai desa, titik kumpul, posko, pengeras suara masjid/balai.
- Kamera: dolly dari puncak ke desa, orbit pelan, jatuh ke satu rumah lalu **masuk ke layar HP**, keluar lagi ke peta. Tiap bab punya sudut baru.

## 6. Bahasa gerak

| Komponen | Perilaku |
|---|---|
| `KineticLine` | kata masuk satu per satu dari bawah, overshoot 6%, kata kunci ganti warna |
| `TypeEdit` | teks diketik, satu kata dicoret lalu diganti |
| `StreakOut` | teks meluncur ke samping dengan motion blur |
| `Morph` | kata → titik → Kenti; tombol → lingkaran → penanda peta |
| `GlowPhone` | HP naik dari blur, miring 3D, pantulan cahaya krem |
| `CursorTap` | kursor jari melengkung, ripple di titik ketuk, bunyi tick |
| `PulseRoute` | denyut berjalan di sepanjang jalan dari balai ke dusun |
| `PinPop` | penanda jatuh dengan pegas, bayangan mengecil saat mendarat |
| `Counter` | angka bergulir (dusun menjawab 0/12) dengan jam menit:detik |
| `CriteriaBar` | bilah kecil di pojok bawah berisi 5 kriteria; yang sedang dibahas menyala |

Masuk memakai spring (damping 14, stiffness 120), keluar ease-in cepat.

## 7. Transisi logo (tiap pergantian bab berbeda, jangan diulang)

| Ke bab | Transisi |
|---|---|
| Masalah | **Ketik lalu tanya**: "Kabar resmi sudah keluar." lalu kursor mundur, muncul "Sudah sampai?" |
| Kenalan CALDERA | **Caping wipe**: caping Kenti jatuh dari atas, membesar menutup layar; saat terangkat, adegan sudah ganti |
| Tanda terima | **Huruf terbang**: C-A-L-D-E-R-A tersebar di diorama, berkumpul, lalu huruf "D" pecah jadi 12 penanda dusun |
| API MAGMA | **Kotak membulat jadi server**: logo berputar 3D (flip kartu), sisi belakangnya simpul data |
| Bantuan | **Stempel**: logo menghantam layar sebagai cap "diterima", getar kamera, riaknya membuka adegan |
| Sinyal hilang | **Padam**: layar mati per baris, tersisa mata Kenti terpejam lalu terbuka; cincin radar keluar dari logo |
| Keberlanjutan | **Orbit**: kamera mengitari logo 180°, di baliknya matahari pagi dan desa |
| Penutup | **Rakit**: wajah, mata, pipi, caping menyusun diri; nama CALDERA ditulis huruf demi huruf dengan kepanjangannya |

## 8. Storyboard (±5:45)

Narasi boleh diperhalus, jangan ditambah klaim. Di tiap bab `CriteriaBar` menyalakan kriteria yang sedang dibahas.

**Bab 0. Pembuka (0:00-0:15)**
Gelap, suara statis HT dan angin. Teks diketik: "Kabar resmi sudah keluar." lalu "**Sudah sampai?**" Kenti muncul, lalu nama tim.

**Bab 1. Relevansi dan dampak, bobot 25% (0:15-1:10)**
- Kamera turun dari puncak Semeru ke Desa Sumberwuluh. Label "Skenario pilot".
- Kartu tanggal "1 Des 2021: peringatan" lalu "4 Des 2021: awan panas", dengan sumber (Tempo, Bisnis/Kabar24). VO: "Desember 2021, PVMBG menyatakan peringatan sudah dikeluarkan sebelum awan panas Semeru. Sebagian warga mengaku tidak menerimanya."
- 12 rumah memunculkan tanda tanya. Teks besar: "**Terkirim belum tentu sampai.**"
- Empat persona fiktif muncul sebagai penanda di desa, kamera singgah satu per satu: Pak Darmo (kepala dusun, harus mengumumkan), Mbak Rina (petugas BPBD, perlu tahu yang diam), Yoga (warga ber-HP), Mbah Sumi (tanpa HP). Beri label "persona ilustratif".
- Sesudah erupsi: jalan terputus, bantuan tertahan. VO: "Dan setelahnya, jalan yang putus membuat bantuan sulit menjangkau desa."
- Penutup bab, jujur: "Evakuasi November 2025 sudah cepat dan tertib. Yang kami kejar: **lebih cepat tahu siapa yang belum menjawab**."

**Bab 2. Kenalan (1:10-1:25)**
Logo, "Tanda terima untuk kabar resmi", lalu lima tahap bergerak sebagai satu jalur: **kirim → terima → umumkan → dihitung → yang diam didatangi**. VO: "CALDERA bukan kanal peringatan baru. Ini tanda terima untuk yang resmi."

**Bab 3. Inovasi: sebelum erupsi (1:25-1:50)**
- Latihan berlabel **UJI**: kabar latihan berjalan ke dusun, rapor waktu per dusun tumbuh sebagai batang 3D.
- Menu Siaga di HP: tas siaga terisi barang satu per satu, langkah sebelum/saat/sesudah, kuis (sumber buku saku BNPB).
- Warga mendaftar dan pilih dusun.
- VO: "Alat yang belum pernah dicoba tidak dipakai saat panik. Jadi dusun bisa berlatih dulu."

**Bab 4. Inovasi, bobot 20%: saat erupsi, Peta Diam (1:50-2:35)**
- Denyut berjalan dari balai ke 12 dusun (label "replay data historis 19 Nov 2025"). Tombol WhatsApp ke kepala dusun ditekan petugas.
- Jatuh ke HP kepala dusun: ketuk "**Saya sudah terima**", lalu "**Sudah saya umumkan**", pengeras suara memancarkan gelombang, isi jumlah rumah tanpa HP (Mbah Sumi tetap terhitung).
- HP warga: teks resmi utuh, "**Saya sudah baca**", lalu "Sudah sampai titik kumpul".
- Kembali ke peta: tiang abu → cokelat muda → cokelat tua, penghitung naik. Satu dusun tidak menjawab.
- Jam: "menit ke-3: kontak cadangan", "menit ke-6: **DIAM**" (merah anggur, berdenyut), tombol "Petugas dikirim", motor meluncur di jalan.
- VO: "Dua tingkat tanda terima, dusun dan rumah. Yang diam naik ke kontak cadangan, lalu didatangi petugas."

**Bab 5. Integrasi API MAGMA, bobot 20% (2:35-3:35)**
- Lima pita data 3D mengalir dari simpul MAGMA ke server, **masing-masing satu adegan ±7 detik** dengan nama endpoint dan kegunaannya: status aktivitas, letusan terkini (VEN), laporan aktivitas (VAR), CAP, lokasi terhadap bahaya.
- Gembok menutup di server: "Token hanya di server", "login dibatasi 1 kali per jam", "cache dan rem kuota".
- Teks resmi masuk ke HP tanpa berubah, muncul "kode keutuhan SHA-256", sumber, dan waktu.
- Lapisan peta naik bertumpuk: KRB (Geoportal Kabupaten Malang/BIG), area pesan CAP, cuaca BMKG, jalan OpenStreetMap. Titik tiap dusun diberi label dari data tersebut.
- Catatan kecil di layar: "Demo publik memakai CAP, lokasi, dan teks replay dari siaran pers. Pengambilan bertoken diuji lokal."
- VO: "Data MAGMA dipakai untuk membaca kejadian, area pesan, dan posisi tiap dusun. Teksnya tidak kami ubah."

**Bab 6. Fungsi: sesudah erupsi (3:35-4:15)**
- Satu ruas jalan ditandai "Tutup", lengkap sumber dan jam.
- Analisis akses: 600 rumah sintetis menyala sebagai titik, yang terputus meredup. Label "data contoh".
- Tiga bendera usulan **titik bantuan/posko** tumbuh di peta 3D, rute tiap opsi menyala, tiga kartu perbandingan masuk bertingkat, BPBD memilih satu.
- Relawan mencatat bantuan (8 kategori) → desa mengonfirmasi (stempel) → warga melihat titik ambil dan jadwal.
- Prioritas penerima bergeser urutan: minta tolong dulu, lalu paket per rumah paling sedikit, lalu warga belum lapor terbanyak.
- Dasbor statistik bergerak.
- Label SIMULASI. VO: "Saat jalan berubah, petugas membandingkan pilihan titik bantuan. Keputusan tetap di BPBD."

**Bab 7. Fungsi: warga dan Bluetooth (4:15-4:42)**
- HP warga: rute jalan kaki ke titik kumpul (tulis "titik kumpul contoh"), tombol "Minta tolong", notifikasi web (tulis "diuji sebagian"), halaman yang pernah dibuka tetap terbaca tanpa sinyal (tulis "diuji sebagian").
- Sinyal seluler hilang, dunia menggelap. Cincin radar 3D dari sebuah HP, dua titik muncul, sinyal melompat antar-HP, getar dan alarm.
- Label besar "**PROTOTIPE · belum diuji di lapangan**". VO: "Saat sinyal seluler hilang, kami membuat prototipe Bluetooth untuk meneruskan tanda peringatan dan membantu tim pencari."

**Bab 8. Fungsi: keamanan dan mutu (4:42-4:58)**
Kartu 3D bergantian: peran diperiksa di server, tidak ada peran yang bisa mengubah teks resmi, log audit, sandi Argon2id, data warga bisa dihapus sendiri, tes otomatis. Lalu diagram arsitektur dirakit: MAGMA → server → web dan Android.

**Bab 9. Keberlanjutan, bobot 15% (4:58-5:30)**
- HP, grup WhatsApp, dan pengeras suara yang sudah ada menyatu ke diorama: "Tanpa perangkat khusus." Komponen umum.
- Jalur roadmap 3D, kamera berhenti di tiap pos: uji lapangan dengan BPBD dan desa → server sendiri dengan cadangan data → SMS → Bluetooth diuji → toa dan LoRa → gunung dan desa lain. Semua berlabel "Rencana".
- Satu kartu jujur "Yang belum": belum ada kesepakatan pilot, koordinat belum dicek di lapangan.
- VO: "Berikutnya: uji lapangan bersama BPBD dan desa, lalu gunung lain."

**Bab 10. Penutup (5:30-5:45)**
Logo dirakit. "CALDERA. Kabar resmi, sekarang ada tanda terimanya." Di bawah: "Boboiboy Magma Mahu Tampil", `caldera-tau.vercel.app`, "Bukan kanal peringatan resmi PVMBG", "© OpenStreetMap contributors", "MAGMA API Hack 2026".

## 9. Potongan darurat (hanya kalau versi penuh tidak akan selesai)

Jangan kerjakan tanpa persetujuan. Ambil bab 0, 1, 4, 5, 6, dan 10 yang sudah dirender, pangkas jadi ±3 menit.

## 10. Contoh mograph (TikTok) untuk acuan gaya

Tiru **teknik**, jangan merek, aset, atau musiknya.

| Contoh | Yang diambil |
|---|---|
| [raihanvisuals: motion Gojek](https://www.tiktok.com/@raihanvisuals/video/7647130394659196178) | tipografi kinetik, morph teks ke logo, HP dengan bloom, tombol jadi lingkaran. **Sudah dibedah per frame, acuan utama** |
| [raihanvisuals: render akhir + sound design](https://www.tiktok.com/@raihanvisuals/video/7649003436050058503) | cara SFX menempel di tiap gerak |
| [raihanvisuals: "which brand next"](https://www.tiktok.com/@raihanvisuals/video/7647193379763408135) | ritme transisi antar merek |
| [raihanvisuals: video SaaS](https://www.tiktok.com/@raihanvisuals/video/7640143771912441095) | tempo presentasi fitur aplikasi |
| [raihanvisuals: Google Flow](https://www.tiktok.com/@raihanvisuals/video/7641968614949653778) | UI bergerak minimalis |
| [geopicofficial: peta 3D](https://www.tiktok.com/@geopicofficial/video/7695426471287950613) | kamera terbang di peta 3D dan garis jarak |
| [globoorbi: peta 3D](https://www.tiktok.com/@globoorbi/video/7703485825677315360) | penanda wilayah dan zoom bertahap |
| [ihyamaulanaa: animasi logo](https://www.tiktok.com/@ihyamaulanaa._/video/7651160552886095125) | logo diam jadi bergerak |
| [zandyn: opening](https://www.tiktok.com/@zandyn._.officialdigital/video/7663449195847666951) | pembuka bersih untuk judul |

Acuan peta 3D dengan banner belok, pohon, dan garis rute menyala (video "Claude Cooked" dari Riki) ada di rekaman layar `D:\hackaton\arkav\20261205-1329-00.8619175.mp4`.

## 11. Cara melapor

Setelah preview 540p: kirim daftar adegan yang sudah jadi, yang dipotong, dan klaim mana yang berlabel simulasi atau prototipe. Jangan bilang "selesai" sebelum file 1080p bisa diputar dan durasinya sudah dicek.

## 12. Pustaka yang dipakai

**Tumpukan utama: Remotion + `@remotion/three` + three.js. Jangan pakai Blender.** Semua 3D dibuat dengan three.js (geometri dari kode, tanpa model unduhan yang lisensinya tidak jelas).

Semua animasi harus dihitung dari nomor frame (`useCurrentFrame`). Pustaka yang punya jam sendiri akan tidak sinkron saat render, kecuali waktunya digeser manual dari frame.

| Pustaka | Lisensi (dicek 13 Des) | Keputusan |
|---|---|---|
| [three.js](https://github.com/mrdoob/three.js) | MIT | **Pakai**: seluruh dunia 3D |
| [remotion](https://github.com/remotion-dev/remotion) | lisensi sendiri, bukan OSI | **Pakai** untuk render; cek syarat di remotion.dev/license, catat di `KREDIT.md`, jangan masukkan ke repo aplikasi |
| [remotion-dev/skills](https://github.com/remotion-dev/skills) | tidak ada lisensi tercantum | **Baca** sebagai panduan Remotion untuk agen; jangan salin isinya |
| [lottie-web](https://github.com/airbnb/lottie-web) | MIT | Opsional, hanya kalau ada berkas Lottie berlisensi jelas |
| [anime.js](https://github.com/juliangarnier/anime) | MIT | Opsional untuk gerak SVG logo, digeser dengan `seek` |
| [gifenc](https://github.com/mattdesl/gifenc) | MIT | Opsional, hanya untuk GIF pratinjau |
| motion, shifty, ola, TweenJS | MIT | Lewati: `spring` dan `interpolate` Remotion sudah cukup |
| two.js, konva | MIT (konva: GitHub tidak mengenali, cek berkasnya) | Lewati: tidak perlu kanvas 2D kedua |
| motion-canvas, manim | MIT | Lewati: alat video terpisah, menggandakan Remotion |
| lume | MIT | Lewati: 3D sudah ditangani three.js |
| Blender | GPL | **Dilarang** (permintaan tim) |

Jangan memasang skill atau menjalankan skrip dari repo mana pun tanpa membaca isinya dulu.
