# CALDERA untuk warga (APK, prototipe)

Versi 0.2 adalah satu aplikasi dengan menu bawah: **Kabar, Evakuasi, Tolong** (halaman warga dari situs, tersimpan untuk dipakai tanpa sinyal setelah sekali dibuka) dan **Radar** (bagian Bluetooth di bawah ini, asli Android). Sejak 0.3 ada pilihan **Saya petugas** (kepala dusun, relawan, desa): menunya **Tugas** (halaman web petugas; tautan kepala dusun bisa ditempel) dan **Radar**. Versi 0.4: tombol **SOS** sekali tekan di Radar; HP yang sedang memancar atau mencari mendapat pemberitahuan SOS berikut jarak dan arah, dan meneruskannya sampai 3 lompatan. Versi 0.5, **teruskan kabar**: HP yang menerima kabar resmi dari situs bisa meneruskan **tanda** "ada peringatan" lewat Bluetooth (sampai 5 loncatan, berlaku 2 jam). HP penerima bergetar dan berbunyi. Tandanya tidak memuat teks dan **tidak bisa dibuktikan asli** (siapa pun yang paham Bluetooth bisa memalsukan), jadi selalu ditampilkan sebagai belum terverifikasi. **Mode siaga** mendengarkan dan meneruskan tanpa memancarkan lokasi. Sinyal tidak pernah menyala sendiri: saat ada kabar atau saat menekan "Saya terjebak", aplikasi menawarkannya dan warga yang menekan. Notifikasi dorong belum ada di dalam APK.

Aplikasi Android kecil supaya tim pencari bisa menemukan warga yang **belum sampai pos pengungsian**, lewat Bluetooth, saat sinyal seluler tidak ada.

> **Status: prototipe.** Lolos kompilasi dan tes unit di GitHub Actions, dan sudah diuji oleh tim di HP (13 Desember 2026). Jangkauan Bluetooth belum diukur dan belum diuji di lapangan.

## Kenapa aplikasi terpisah

Situs web (PWA) tidak boleh memancarkan Bluetooth dari peramban. Karena itu bagian ini harus aplikasi Android. iPhone belum didukung.

## Cara kerja

| Peran | Yang terjadi |
|---|---|
| Warga | Pilih dusun, nyalakan sinyal "belum sampai" atau "butuh bantuan". Kalau tim pencari ada di dekatnya, HP bergetar. Tekan "Saya sudah sampai pos" untuk berhenti |
| Tim pencari | Melihat daftar dan radar: status, dusun, perkiraan jarak dan arah, umur kabar |

HP yang menyalakan aplikasi ikut meneruskan sinyal orang lain, paling banyak 3 loncatan, hanya kabar yang umurnya 15 detik atau kurang. Entri hilang dari daftar setelah 5 menit tanpa kabar baru.

## Data dan privasi

- Yang dipancarkan: ID acak per sesi, nomor dusun, status, lokasi, waktu, dan akurasi GPS. **Tanpa nama, nomor HP, atau NIK.**
- Sinyal Bluetooth **tidak pernah dikirim ke server**. Sejak versi 0.2 aplikasi punya izin internet, hanya untuk halaman warga dari situs CALDERA (kabar, rute, minta tolong). Alamat lain dibuka di luar aplikasi.
- Tidak ada yang disimpan di HP.

## Batasan

- Hanya terdengar oleh HP yang berdekatan dan memasang aplikasi ini. Jangkauan Bluetooth di lapangan belum diukur.
- Sinyal tidak ditandatangani, jadi bisa dipalsukan. Karena itu teks resmi **tidak** dikirim lewat Bluetooth.
- GPS HP bisa meleset. Kalau jarak lebih kecil dari ketelitian GPS, arah ditulis "kira-kira".
- HP dengan penghemat baterai agresif bisa mematikan pemancar.
- Bukan pengganti petugas, HT, atau kanal peringatan resmi.

## Mengambil APK

1. Buka repo di GitHub, tab **Actions**, alur **APK CALDERA Cari**.
2. Pilih jalan terbaru yang berhasil, unduh artefak **caldera-cari-apk**.
3. Pindahkan `app-debug.apk` ke HP (Android 8 atau lebih baru), pasang, izinkan pemasangan dari sumber tersebut.

## Uji dengan dua HP

Lakukan di luar ruangan supaya GPS dapat.

| Langkah | Yang diharapkan |
|---|---|
| Nyalakan Bluetooth dan Lokasi di kedua HP, beri semua izin | Tidak ada pesan masalah |
| HP A: "Saya warga", pilih dusun, pancarkan | Muncul status sedang memancar |
| HP B: "Saya tim pencari" | HP A muncul di daftar dalam beberapa detik; HP A bergetar |
| Jauhkan HP A 10, 30, dan 50 langkah | Catat di jarak berapa sinyal hilang |
| Kunci layar HP A 5 menit | Masih muncul di HP B |
| HP A: "Saya sudah sampai pos" | Di HP B statusnya berubah menjadi sudah sampai |

Catat merek HP dan hasilnya. Penerusan antar-HP baru bisa diuji dengan tiga HP.

## Dari web CALDERA

- Halaman warga (`/w/DSNxx`) punya kartu "Tidak bisa sampai titik kumpul?" dengan tombol **Buka CALDERA Cari** (hanya muncul di Android). Dusunnya sudah terisi di aplikasi.
- `/cari` berisi cara kerja, cara pasang, dan mode tim. Ada di menu **Siaga bencana**.
- Tautannya `calderacari://warga?dusun=N`. Membuka tautan hanya memilih layar; sinyal baru menyala kalau tombol di aplikasi ditekan.
- Tombol unduh APK muncul setelah `BERKAS_APK` di `src/lib/cari.ts` diisi.
