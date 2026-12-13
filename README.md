<p align="center"><img src="public/logo-caldera-hd.png" alt="Logo CALDERA" width="120" /></p>

<h1 align="center">CALDERA</h1>

<p align="center"><b>Dari pemantauan gunung api, sampai ke setiap dusun.</b><br />
Confirmed Alerts, Learning, Dusun-level Evacuation, Relay, and Access</p>

<p align="center"><a href="https://caldera-tau.vercel.app">Coba demo</a> · <a href="https://caldera-tau.vercel.app/mulai">Mulai sebagai warga</a> · <a href="https://caldera-tau.vercel.app/siaga">Fitur edukasi</a> · <a href="https://caldera-tau.vercel.app/cari">Unduh aplikasi Android</a></p>

CALDERA adalah aplikasi mitigasi gunung api yang menghubungkan rekomendasi resmi PVMBG dengan setiap dusun. Aplikasi ini membantu petugas mengetahui dusun mana yang sudah menerima kabar, mana yang belum merespons, dan di mana bantuan paling dibutuhkan.

Dibuat oleh tim **Boboiboy Magma Mahu Tampil** untuk MAGMA API Hack 2026. Rancangan pilot: Desa Sumberwuluh, Kabupaten Lumajang, dengan simulasi berdasarkan peristiwa Semeru 19 November 2025.

> Repo ini privat dan terikat NDA. Nama dusun, orang, dan nomor di dalam demo adalah data sintetis. CALDERA **bukan** kanal peringatan resmi PVMBG.

## Daftar isi

[Masalah](#masalah) · [Solusi](#solusi) · [Fitur](#fitur) · [API MAGMA](#pemanfaatan-api-magma) · [Teknologi](#teknologi) · [Instalasi](#instalasi) · [Alur demo](#alur-demo) · [Batasan](#batasan-saat-ini) · [Dokumen](#dokumen)

## Masalah

Tingkat aktivitas gunung api dan rekomendasi resmi sudah diterbitkan. Namun, petugas belum tentu mengetahui apakah kabar tersebut sudah sampai ke seluruh warga, siapa yang sudah mengumumkannya, dan dusun mana yang perlu segera dihubungi atau didatangi.

## Solusi

1. **Kirim.** Petugas BPBD meneruskan kabar resmi ke seluruh dusun dengan satu tombol.
2. **Terima.** Kepala dusun membaca teks resmi dan mengonfirmasi penerimaannya.
3. **Umumkan.** Kepala dusun mengumumkan kabar kepada warga, termasuk yang tidak memiliki ponsel.
4. **Pantau.** Peta Diam menampilkan respons setiap dusun. Kontak cadangan dihubungi pada menit ke-3, dan dusun yang belum merespons ditandai pada menit ke-6.
5. **Datangi.** Petugas dikirim ke dusun yang belum merespons, lalu bantuan disalurkan sesuai prioritas.

Teks resmi selalu ditampilkan utuh beserta sumber dan waktunya. Warna pada Peta Diam menunjukkan status tanda terima, bukan tingkat bahaya.

## Fitur

| Pengguna | Fitur utama |
|---|---|
| Warga | Kabar resmi per dusun, notifikasi, layar peringatan penuh, rute ke titik kumpul, permintaan pertolongan, dan absen |
| Kepala dusun | Konfirmasi penerimaan, pengumuman melalui pengeras suara atau WhatsApp, dan pendataan rumah tanpa ponsel |
| Petugas BPBD | Peta Diam, eskalasi, latihan beserta rapor per dusun, kondisi ruas jalan, dan opsi lokasi posko |
| Petugas desa dan relawan | Pengelolaan kontak, impor CSV, serta pencatatan dan konfirmasi bantuan |
| Tim pencari | Prototipe Android untuk membantu menemukan warga melalui Bluetooth tanpa sinyal seluler |

**Edukasi kesiapsiagaan.** Menu [Siaga bencana](https://caldera-tau.vercel.app/siaga) memuat daftar tas siaga, panduan sebelum, saat, dan sesudah erupsi, cerita Semeru, serta kuis. Tujuannya agar warga siap, paham, dan tetap tenang.

**Opsi lokasi posko.** Petugas membandingkan tiga opsi titik bantuan pada dua skenario jalan terputus. Perhitungannya berdasarkan jaringan jalan OpenStreetMap dan sebaran permukiman, saat ini dengan 600 rumah sintetis.

**Rute ke titik kumpul.** Jalan kaki terpendek dihitung di ponsel dan melewati ruas yang tidak ditutup petugas. Setelah halaman dibuka sekali, fitur ini tetap berfungsi tanpa sinyal. Hasilnya adalah hitungan jarak, bukan penilaian keamanan jalan.

**Peta.** Peta memuat Kawasan Rawan Bencana, area pesan CAP PVMBG, posisi gunung, serta cuaca dan peringatan dini BMKG. Setiap lapisan dapat dinyalakan atau dimatikan. Zona dan tingkat aktivitas berasal dari sumber resmi; CALDERA tidak menghitungnya sendiri.

**Absen warga.** Warga dapat mendaftar dengan nomor ponsel dan PIN, lalu melaporkan kondisinya. Kabar resmi tetap dapat dibaca tanpa mendaftar, dan warga dapat menghapus akunnya sendiri.

## Pemanfaatan API MAGMA

| Data | Endpoint | Kegunaan |
|---|---|---|
| Tingkat aktivitas | `/api/v2/volcano/list/status-date` | Status gunung api dan tanggal berlakunya |
| Letusan terkini (VEN) | `/api/v2/volcano/ven/latest` | Pemantauan kejadian |
| Laporan aktivitas (VAR) | `/api/v2/volcano/var/{kode}` dan `/var/filter` | Rekomendasi resmi, pembentukan kejadian, dan simulasi |
| Peringatan CAP | `/api/public/cap/feed` | Peringatan berformat standar beserta wilayahnya |
| Geohazard Location Awareness | `/api/public/geohazard/my-location` | Posisi dusun dan fasilitas terhadap zona rawan bencana |

Seluruh data bertoken diakses dari server. Token disimpan terenkripsi, login dibatasi satu kali per jam, dan pemakaian kuota dikendalikan dengan cache.

## Teknologi

| Bagian | Teknologi |
|---|---|
| Web dan PWA | Next.js 15, React 19, TypeScript, service worker, Web Push |
| Data | Prisma; SQLite di laptop dan PostgreSQL di demo; validasi dengan Zod |
| Peta dan visual 3D | Leaflet, OpenStreetMap, three.js |
| Android | Kotlin, Bluetooth |
| Pengujian dan rilis | Vitest, GitHub Actions, Vercel |

Setiap PR menjalankan pemeriksaan tipe, tes, dan build. Situs diterbitkan otomatis dari `main`, sedangkan APK dibangun melalui GitHub Actions.

## Kesesuaian dengan kriteria penilaian

| Kriteria | Jawaban CALDERA |
|---|---|
| Relevansi dan dampak (25%) | Menutup celah antara kabar resmi yang terbit dan kabar yang benar-benar diterima tiap dusun, termasuk warga tanpa ponsel |
| Inovasi (20%) | Tanda terima per dusun (Peta Diam), eskalasi menit ke-3 dan ke-6, opsi lokasi posko dari jaringan jalan, dan prototipe pencarian lewat Bluetooth |
| Pemanfaatan API MAGMA (20%) | Tingkat aktivitas, VEN, VAR, CAP, dan Geohazard Location Awareness, diakses dengan cache dan pembatasan kuota |
| Fungsi dan kualitas teknis (20%) | Hak akses diperiksa di server, teks resmi tidak dapat diubah, token terenkripsi, serta tes otomatis di setiap PR |
| Keberlanjutan (15%) | Memanfaatkan ponsel, WhatsApp, dan pengeras suara desa; sumber terbuka sebagai komponen utama; rencana pilot di [docs/PILOT.md](docs/PILOT.md) |

## Arsitektur

```mermaid
flowchart LR
  M[MAGMA Indonesia] --> S[Server Next.js]
  B[BMKG dan peta KRB] --> S
  S --> D[(PostgreSQL)]
  S --> P[Petugas BPBD: Peta Diam]
  S --> K[Kepala dusun]
  S --> W[Warga: PWA dan Android]
  K --> W
```

## Tampilan aplikasi

Seluruh nama dan data pada tangkapan layar bersifat fiktif.

**Warga**

![Tampilan warga](docs/gambar/warga.jpg)

**Petugas BPBD**

![Tampilan BPBD](docs/gambar/bpbd.jpg)

**Petugas desa dan kepala dusun**

![Tampilan desa dan kepala dusun](docs/gambar/desa-kadus.jpg)

## Instalasi

Diperlukan Node.js 22 atau yang lebih baru.

```bash
npm install
cp .env.example .env     # lihat variabel wajib di bawah
npm run db:generate
npm run db:push
npm run seed             # sandi akun demo tertulis di data/privat/akun-seed.txt
npm run krb              # label zona rawan bencana (perlu internet)
npm run dev              # http://localhost:3000
```

Variabel wajib: `SESSION_SECRET`, `TOKEN_ENC_KEY`, `DATABASE_URL=file:./dev.db`, dan `NEXT_PUBLIC_PAKAI_MOCK=0`. Penjelasan variabel lain tersedia di [.env.example](.env.example). Kredensial MAGMA hanya diisi di `.env` dan tidak boleh di-commit.

| Perintah tambahan | Kegunaan |
|---|---|
| `npm run worker` | Memantau MAGMA, menjalankan eskalasi, dan memproses antrean notifikasi (terminal kedua) |
| `npm test` | Menjalankan tes |
| `npm run lint` | Memeriksa tipe |

## Alur demo

1. Buka [`/login`](https://caldera-tau.vercel.app/login), lalu pilih **Petugas BPBD**. Di laptop, tombol demo muncul jika `LOGIN_DEMO=1`.
2. Tekan **Putar simulasi**, lalu **Kirim kabar ke dusun**.
3. Masuk sebagai **Kepala dusun**, tekan **Saya sudah terima**, lalu **Sudah saya umumkan**.
4. Kembali ke Peta Diam. Status dusun tersebut sudah berubah, sedangkan dusun yang belum merespons masuk eskalasi.

Halaman [`/pratinjau`](https://caldera-tau.vercel.app/pratinjau) menampilkan aplikasi warga seukuran ponsel di layar laptop.

## Batasan saat ini

**Pengiriman**
- SMS, surel, dan WhatsApp otomatis masih berupa simulasi. Tombol berbagi ke WhatsApp dan notifikasi aplikasi sudah berfungsi.
- Notifikasi aplikasi memerlukan internet dan baru dicoba di satu ponsel (13 Desember 2026).
- Di web, layar peringatan penuh muncul setelah notifikasi diketuk atau saat halaman dusun terbuka.
- Demo di Vercel tidak memakai worker. Eskalasi dan antrean berjalan saat Peta Diam dibuka, dan teks simulasinya berasal dari siaran pers Kementerian ESDM.

**Bluetooth**
- APK masih prototipe dan sudah dicoba di ponsel tim (13 Desember 2026). Jangkauannya belum diukur dan belum diuji di lapangan.

**Data dan izin**
- Opsi lokasi posko memakai rumah sintetis dan belum ditetapkan oleh pihak mana pun.
- Koordinat dusun berasal dari analisis permukiman dan belum diperiksa di lapangan.
- Lapisan KRB berasal dari geoportal Kabupaten Malang dengan cadangan BIG (peta Semeru terbitan 1996), bukan WMS MAGMA. Ketentuan pakai kedua layanan serta izin sebar ulang batas desa BIG belum diverifikasi.
- Peta dasar Esri dan Google bersifat opsional dan merupakan layanan proprietary.
- Nomor ponsel pada absen warga belum diverifikasi dengan OTP. Selama mode demo aktif, nomor disamarkan.
- Kerja sama pilot dengan BPBD dan pemerintah desa belum dikonfirmasi.

## Dokumen

| Dokumen | Isi |
|---|---|
| [KOMPONEN.md](docs/KOMPONEN.md) | Komponen, versi, sumber, dan lisensi |
| [KEAMANAN.md](docs/KEAMANAN.md) | Keamanan dan hak akses |
| [PILOT.md](docs/PILOT.md) | Rencana pilot |
| [BLUETOOTH.md](docs/BLUETOOTH.md) | Cara kerja aplikasi pencarian |
| [DESAIN.md](docs/DESAIN.md) | Panduan desain |
| [AI.md](docs/AI.md) | Penggunaan asisten AI |
| [npm-audit.txt](docs/audit/npm-audit.txt) | Hasil audit dependensi |
