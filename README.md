# CALDERA

**Confirmed Alerts, Learning, Dusun-level Evacuation, Relay, and Access.**

Aplikasi web (PWA) yang membantu petugas tahu **dusun mana yang belum menjawab** setelah kabar resmi gunung api keluar, lalu menemani distribusi bantuan sesudahnya. Pilot: Desa Sumberwuluh, Lumajang (replay Semeru 19 November 2025).

> Repo privat, terikat NDA. Semua nama dusun, orang, dan nomor adalah **data sintetis**. CALDERA **bukan** kanal peringatan resmi PVMBG.

Demo: https://caldera-tau.vercel.app (halaman perkenalan interaktif) · [Desain system](docs/DESAIN.md) · Warga mulai di [/mulai](https://caldera-tau.vercel.app/mulai) · Repo: https://github.com/salfyea/caldera

## Masalah

Status gunung dan rekomendasi resmi sudah diterbitkan. Yang belum terlihat di lapangan: apakah kabar itu **sampai** ke tiap dusun, siapa yang sudah mengumumkannya, dan dusun mana yang harus ditelepon atau didatangi.

## Fitur dan cara kerja

| Peran | Yang dilakukan |
|---|---|
| Petugas BPBD | Peta Diam: status tanda terima tiap dusun, urutan kirim, eskalasi menit 3 dan 6, tombol "Petugas dikirim", label zona KRB; latihan berlabel UJI dengan rapor per dusun; status ruas jalan, opsi titik distribusi, dan peta usulan titik bantuan (simulasi). Ketuk dusun, ruas, atau titik untuk rinciannya |
| Kepala dusun | Buka tautan, baca teks resmi, tekan "Saya sudah terima" dan "Sudah saya umumkan", bagikan ke WhatsApp, isian warga tanpa HP |
| Warga | Pilih dusun, pasang di layar utama, nyalakan notifikasi, layar peringatan penuh berisi teks resmi, lihat titik kumpul dan titik ambil; menu **Siaga bencana** ([/siaga](https://caldera-tau.vercel.app/siaga)): tas siaga, sebelum/saat/sesudah erupsi, cerita Semeru, kuis |
| Petugas desa | Lihat dusun dan kontak, impor data dari CSV, uji SMS (simulasi), catat dan konfirmasi bantuan |
| Tim pencari (prototipe) | Aplikasi Android **CALDERA Cari**: menemukan warga yang belum sampai pos lewat Bluetooth, tanpa sinyal seluler. Belum diuji di HP, lihat [docs/BLUETOOTH.md](docs/BLUETOOTH.md) |

Teks resmi ditampilkan **apa adanya**, dengan sumber dan waktu. Warna di Peta Diam menunjukkan **status tanda terima**, bukan tingkat bahaya. Halaman kepala dusun dan warga tetap bisa dibuka tanpa sinyal setelah pernah dibuka.

## Pemanfaatan API MAGMA

| Data | Endpoint | Dipakai untuk |
|---|---|---|
| Tingkat aktivitas | `/api/v2/volcano/list/status-date` | Status gunung dan tanggal berlakunya |
| Letusan terkini (VEN) | `/api/v2/volcano/ven/latest` | Pemantauan kejadian |
| Laporan aktivitas (VAR) | `/api/v2/volcano/var/{kode}` dan `/var/filter` | Rekomendasi resmi, pembentukan kejadian, replay |
| CAP | `/api/public/cap/feed` | Peringatan berformat standar |
| Geohazard Location Awareness | `/api/public/geohazard/my-location` | Label zona KRB per dusun dan per titik fasilitas calon titik bantuan |

Semua panggilan dari server. Token disimpan terenkripsi, login dibatasi 1 kali per jam, ada cache dan rem kuota.

## Teknologi

Next.js 15 (App Router, TypeScript), Prisma (SQLite di laptop, PostgreSQL di demo), Leaflet dengan OpenStreetMap, Zod, Web Push, service worker, Vitest. Aplikasi CALDERA Cari: Kotlin, dibangun oleh GitHub Actions (folder `android/`).

Daftar komponen, versi, sumber, dan lisensi: [docs/KOMPONEN.md](docs/KOMPONEN.md). Hasil `npm audit`: [docs/audit/npm-audit.txt](docs/audit/npm-audit.txt). Keamanan route: [docs/KEAMANAN.md](docs/KEAMANAN.md).

## Instalasi

Perlu Node.js 22 atau lebih baru.

```bash
npm install
cp .env.example .env     # isi SESSION_SECRET, TOKEN_ENC_KEY, DATABASE_URL=file:./dev.db, NEXT_PUBLIC_PAKAI_MOCK=0
npm run db:generate
npm run db:push
npm run seed             # sandi akun demo tertulis di data/privat/akun-seed.txt
npm run krb              # label zona KRB (perlu internet)
npm run dev              # http://localhost:3000
npm run worker           # di terminal kedua: polling, eskalasi, antrean notifikasi
npm test
```

Variabel lain dijelaskan di [.env.example](.env.example). Kredensial MAGMA hanya diisi di `.env` dan tidak pernah di-commit.

## Penggunaan (alur demo)

1. Buka `/login`, pilih **Petugas BPBD** (tombol demo muncul bila `LOGIN_DEMO=1`).
2. Tekan **Putar simulasi**, lalu **Kirim kabar ke dusun**.
3. Masuk sebagai **Kepala dusun**, tekan **Saya sudah terima**, lalu **Sudah saya umumkan**.
4. Kembali ke Peta Diam: dusun itu berubah warna. Dusun yang diam naik eskalasi.

## Absen warga

Warga daftar dengan nomor HP dan PIN (teks resmi tetap bisa dibaca tanpa daftar). Kepala dusun, petugas desa, dan BPBD melihat siapa yang belum melapor. Nomor belum diverifikasi OTP; selama masuk demo aktif nomor disamarkan; warga bisa menghapus akunnya.

## CI/CD

- `.github/workflows/ci.yml`: setiap PR dan push ke `main` menjalankan cek tipe, tes, dan build.
- `.github/workflows/apk.yml`: perubahan di `android/` diuji dan dibangun jadi APK; di `main` APK diterbitkan ke halaman Releases.
- Situs dideploy otomatis oleh Vercel dari `main`. Tombol unduh di `/cari` memakai `public/unduh/caldera-cari.apk`, diperbarui lewat PR.

## Meninjau di laptop

`/pratinjau` menampilkan layar aplikasi warga seukuran HP dengan menu bawah. Radar Bluetooth hanya berjalan di APK.

## Jalan evakuasi dan minta tolong

- Jalan kaki terpendek ke titik kumpul dihitung di HP dari jaringan jalan OpenStreetMap (`node scripts/buat-rute.mjs`), tetap jalan tanpa sinyal setelah halaman dibuka sekali. Ruas yang ditutup petugas dilewati. Ini hitungan jarak, bukan penilaian jalan aman.
- Warga terdaftar bisa mengirim "Saya terjebak / Ada yang terluka / Butuh diantar" beserta posisi. Petugas melihatnya di Absen warga dan bisa dipandu ke sana.
- Kepala dusun bisa membagikan posisinya 30 menit supaya warga menemukan petugas terdekat.

## Isi peta

- **Kawasan Rawan Bencana** gunung api (geoportal Kabupaten Malang, cadangan BIG), dengan teks zonanya apa adanya.
- **Legenda di peta** dengan centang untuk mematikan tiap lapisan.
- **Area pesan CAP PVMBG** terbaru, **posisi gunung**, dan **level aktivitas** dari feed publik MAGMA (tanpa token).
- **Cek zona lokasi saya**: bertanya ke MAGMA (`my-location`); lokasi tidak disimpan.
- Peta dasar bisa dipilih: OpenStreetMap, Rupabumi Indonesia (BIG), OpenTopoMap, citra satelit Esri, serta Google bila `NEXT_PUBLIC_GOOGLE_MAPS_KEY` diisi (Esri dan Google layanan proprietary).
- **Cuaca dan peringatan dini BMKG** tampil di halaman warga, kepala dusun, dan Peta Diam.

CALDERA tidak menghitung zona atau status gunung sendiri.

## Yang belum, dan batasannya

- Notifikasi aplikasi butuh internet. Sudah dicoba di satu HP (13 Des); merek dan jenis HP lain belum.
- Layar peringatan penuh muncul saat notifikasi diketuk atau saat halaman dusun terbuka. Aplikasi web tidak bisa mengambil alih layar seperti panggilan telepon.
- SMS, email, dan WhatsApp otomatis masih **simulasi**.
- **CALDERA Cari** bisa diunduh dari halaman `/cari` (APK prototipe). Sudah dicoba di HP tim (13 Des); jangkauan Bluetooth belum diukur dan belum diuji di lapangan.
- Lapisan KRB di peta berasal dari geoportal Kabupaten Malang (cadangan: BIG), peta terbit 1996 untuk Semeru, **bukan** WMS MAGMA (nama lapisannya belum didapat dari panitia). Ketentuan pakai kedua layanan belum diverifikasi.
- Latihan memakai SMS simulasi; yang sampai sungguhan hanya notifikasi aplikasi dan halaman kepala dusun.
- Di demo Vercel tidak ada worker: eskalasi dan antrean berjalan saat Peta Diam dibuka, dan teks replay berasal dari siaran pers Kementerian ESDM.
- Angka titik distribusi adalah simulasi dengan 600 rumah sintetis, bukan data lapangan. Peta usulan belum disetujui siapa pun.
- Izin sebar ulang data batas desa (BIG) belum diverifikasi.
- Koordinat dusun berasal dari analisis permukiman; belum dicek di lapangan.
- Kesediaan BPBD atau pemerintah desa untuk pilot belum dikonfirmasi.

## Asisten AI

Lihat [docs/AI.md](docs/AI.md).
