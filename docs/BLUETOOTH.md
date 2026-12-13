# CALDERA Cari (prototipe)

Aplikasi Android kecil supaya tim pencari bisa menemukan warga yang **belum sampai pos pengungsian**, lewat Bluetooth, saat sinyal seluler tidak ada.

> **Status: prototipe.** Lolos kompilasi dan tes unit di GitHub Actions. **Belum pernah diuji di HP sungguhan.** Jangan disebut sebagai fitur yang sudah terbukti.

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
- Aplikasi **tidak punya izin internet**, jadi tidak ada data yang bisa dikirim ke server.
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
