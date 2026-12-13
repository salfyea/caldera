<p align="center"><img src="public/logo-caldera-hd.png" alt="Logo CALDERA" width="120" /></p>

<h1 align="center">CALDERA</h1>

<p align="center"><b>Dari pemantauan gunung api, sampai ke setiap dusun.</b><br />
Confirmed Alerts, Learning, Dusun-level Evacuation, Relay, and Access</p>

<p align="center"><a href="https://caldera-tau.vercel.app">Coba demo</a> · <a href="https://caldera-tau.vercel.app/mulai">Mulai sebagai warga</a> · <a href="https://caldera-tau.vercel.app/siaga">Fitur edukasi</a> · <a href="https://caldera-tau.vercel.app/cari">Unduh aplikasi Android</a></p>

<p align="center"><a href="https://drive.google.com/file/d/1lDOfrZpln1QCVwC46CkNIgGl4MLSp6l_/view">▶ Tonton video pengenalan</a> · <a href="https://drive.google.com/file/d/19ZWKt_zCH_mNoSGSoThhGsrLcbW9-nNK/view">📄 Baca proposal</a></p>

CALDERA adalah aplikasi mitigasi gunung api yang menghubungkan rekomendasi resmi PVMBG dengan setiap dusun. Petugas mengetahui dusun mana yang sudah menerima kabar dan mana yang belum merespons. Warga tetap dapat **mencari jalan evakuasi tanpa sinyal**, dan aplikasi Android-nya membantu **tim pencari menemukan warga lewat Bluetooth**.

Dibuat oleh tim **Boboiboy Magma Mahu Tampil** untuk MAGMA API Hack 2026. Rancangan pilot: Desa Sumberwuluh, Kabupaten Lumajang, dengan simulasi berdasarkan peristiwa Semeru 19 November 2025.

> Repo ini privat dan terikat NDA. Nama dusun, orang, dan nomor di dalam demo adalah data sintetis. CALDERA **bukan** kanal peringatan resmi PVMBG.

## Keunggulan

| | |
|---|---|
| **Tanda terima per dusun** | Peta Diam menunjukkan dusun yang sudah menerima, sudah mengumumkan, dan yang belum merespons |
| **Evakuasi luring** | Rute jalan kaki ke titik kumpul dihitung di ponsel dan tetap berfungsi tanpa sinyal |
| **Bluetooth** | Radar tim pencari, tombol SOS, dan penerusan tanda peringatan antarponsel (prototipe Android) |
| **Teks resmi utuh** | Rekomendasi PVMBG tampil tanpa diubah, lengkap dengan sumber dan waktu |
| **Edukasi kesiapsiagaan** | Tas siaga, panduan sebelum, saat, dan sesudah erupsi, cerita Semeru, serta kuis |
| **Opsi lokasi posko** | Perbandingan titik bantuan berdasarkan jaringan jalan saat ada jalan terputus |
| **Menjangkau yang tanpa ponsel** | Kepala dusun mencatat rumah yang diberi tahu langsung |

## Daftar isi

[Masalah dan solusi](#masalah-dan-solusi) · [Alur warga](#alur-warga) · [Bluetooth](#bluetooth) · [Evakuasi luring](#evakuasi-luring) · [Petugas](#untuk-petugas) · [API MAGMA](#pemanfaatan-api-magma) · [Teknologi](#teknologi) · [Kriteria](#kesesuaian-dengan-kriteria-penilaian) · [Instalasi](#instalasi) · [Batasan](#batasan-saat-ini)

## Masalah dan solusi

Tingkat aktivitas gunung api dan rekomendasi resmi sudah diterbitkan. Namun, petugas belum tentu mengetahui apakah kabar tersebut sudah sampai ke seluruh warga, siapa yang sudah mengumumkannya, dan dusun mana yang perlu segera didatangi.

```mermaid
flowchart LR
  A[1. Kirim<br/>BPBD] --> B[2. Terima<br/>Kepala dusun] --> C[3. Umumkan<br/>ke warga] --> D[4. Pantau<br/>Peta Diam] --> E[5. Datangi<br/>yang diam]
```

Kontak cadangan dihubungi pada menit ke-3, dan dusun yang belum merespons ditandai pada menit ke-6.

## Alur warga

Warga cukup membuka satu tautan, [/mulai](https://caldera-tau.vercel.app/mulai). Membaca kabar **tidak perlu mendaftar**.

```mermaid
flowchart TD
  A([Buka tautan /mulai]) --> B[Pilih dusun]
  B --> C[Perkenalan 3 langkah<br/>dan nyalakan notifikasi]
  C --> D[Halaman Kabar Warga]
  D -->|Ada kabar resmi| E[Layar peringatan<br/>berisi teks resmi]
  E --> F[Tekan Saya sudah baca]
  F --> G[Evakuasi:<br/>lihat rute ke titik kumpul]
  G --> H{Bisa sampai?}
  H -->|Ya| I[Tandai sampai di titik kumpul]
  H -->|Tidak| J[Minta tolong, telepon 112,<br/>atau nyalakan sinyal Bluetooth]
```

| Waktu | Yang dilakukan warga |
|---|---|
| **Sebelum** | Pilih dusun, nyalakan notifikasi, siapkan tas siaga, ikuti kuis |
| **Saat** | Baca teks resmi, ikuti rute, laporkan sudah sampai, atau minta tolong |
| **Sesudah** | Lihat titik ambil bantuan beserta jadwalnya |

Melapor sudah sampai dan meminta pertolongan lewat aplikasi memerlukan pendaftaran dengan nomor ponsel dan PIN. Telepon darurat 112 dapat dipakai tanpa mendaftar, dan warga dapat menghapus akunnya sendiri.

<table>
<tr>
<td align="center" valign="top"><img src="docs/gambar/warga-pilih-dusun.jpg" width="200" alt="1. Pilih dusun" /><br /><sub>1. Pilih dusun</sub></td>
<td align="center" valign="top"><img src="docs/gambar/warga-peringatan.jpg" width="200" alt="2. Layar peringatan" /><br /><sub>2. Layar peringatan</sub></td>
<td align="center" valign="top"><img src="docs/gambar/warga-rute.jpg" width="200" alt="3. Rute evakuasi" /><br /><sub>3. Rute evakuasi</sub></td>
<td align="center" valign="top"><img src="docs/gambar/warga-tolong.jpg" width="200" alt="4. Minta tolong" /><br /><sub>4. Minta tolong</sub></td>
</tr>
</table>

## Bluetooth

Aplikasi Android **CALDERA** memakai Bluetooth saat jaringan seluler tidak tersedia.

| Fitur | Cara kerja |
|---|---|
| **Radar tim pencari** | Menampilkan warga yang belum sampai atau butuh bantuan, beserta dusun serta perkiraan jarak dan arah |
| **SOS** | Satu tombol. Ponsel di sekitar menerima pemberitahuan dan meneruskannya hingga 3 lompatan |
| **Teruskan kabar** | Meneruskan *tanda* adanya peringatan hingga 5 lompatan selama 2 jam; ponsel penerima bergetar dan berbunyi |
| **Mode siaga** | Mendengarkan dan meneruskan tanpa memancarkan lokasi |

Sinyal tidak menyala sendiri, hanya setelah warga menekan tombol. Yang dipancarkan adalah ID acak, dusun, status, lokasi, dan waktu, tanpa nama atau nomor ponsel. Tanda peringatan tidak memuat teks resmi dan selalu ditampilkan sebagai belum terverifikasi. Rinciannya ada di [docs/BLUETOOTH.md](docs/BLUETOOTH.md).

<p align="center"><img src="docs/gambar/bluetooth-radar.jpg" width="230" alt="Gambaran layar radar tim pencari" /><br /><sub>Gambaran layar mode tim (prototipe)</sub></p>

## Evakuasi luring

- Jalan kaki terpendek ke titik kumpul dihitung di ponsel dari jaringan jalan OpenStreetMap.
- Setelah halaman dibuka satu kali, halaman warga, kepala dusun, dan siaga bencana tetap dapat dibuka tanpa sinyal.
- Ruas jalan yang ditutup petugas dilewati dalam perhitungan.
- Kabar yang tersimpan diberi keterangan waktu, sehingga tidak terlihat seperti kabar baru.

Hasilnya adalah hitungan jarak, bukan penilaian keamanan jalan.

## Edukasi dan kepala dusun

<table>
<tr>
<td align="center" valign="top"><img src="docs/gambar/warga-siaga.jpg" width="220" alt="Siaga bencana" /><br /><sub>Siaga bencana</sub></td>
<td align="center" valign="top"><img src="docs/gambar/kadus.jpg" width="220" alt="Kepala dusun: terima dan umumkan" /><br /><sub>Kepala dusun: terima dan umumkan</sub></td>
</tr>
</table>

## Untuk petugas

| Peran | Fitur |
|---|---|
| Petugas BPBD | Peta Diam, eskalasi, latihan beserta rapor per dusun, kondisi ruas jalan, opsi lokasi posko, statistik, dan absen warga |
| Kepala dusun | Konfirmasi penerimaan, pengumuman lewat pengeras suara atau WhatsApp, dan pendataan rumah tanpa ponsel |
| Petugas desa dan relawan | Kontak, impor CSV, serta pencatatan dan konfirmasi bantuan |

<table>
<tr>
<td align="center"><img src="docs/gambar/bpbd-peta-diam.jpg" width="420" alt="Peta Diam" /><br /><sub>Peta Diam</sub></td>
<td align="center"><img src="docs/gambar/bpbd-titik-bantuan.jpg" width="420" alt="Opsi lokasi posko" /><br /><sub>Opsi lokasi posko</sub></td>
</tr>
<tr>
<td align="center"><img src="docs/gambar/bpbd-statistik.jpg" width="420" alt="Statistik dan prioritas" /><br /><sub>Statistik dan prioritas bantuan</sub></td>
<td align="center"><img src="docs/gambar/desa-dasbor.jpg" width="420" alt="Dasbor desa" /><br /><sub>Dasbor desa</sub></td>
</tr>
</table>

Warna pada Peta Diam menunjukkan status tanda terima, bukan tingkat bahaya. Zona dan tingkat aktivitas berasal dari sumber resmi. Peta memuat Kawasan Rawan Bencana, area pesan CAP PVMBG, posisi gunung, serta cuaca dan peringatan dini BMKG. Seluruh data pada tangkapan layar bersifat fiktif.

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

<p>
<img src="https://img.shields.io/badge/Next.js_15-1f1410?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js 15" />
<img src="https://img.shields.io/badge/React_19-3d2b1f?style=for-the-badge&logo=react&logoColor=white" alt="React 19" />
<img src="https://img.shields.io/badge/TypeScript-6b4a33?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
<img src="https://img.shields.io/badge/PWA-8a5a36?style=for-the-badge&logo=pwa&logoColor=white" alt="PWA" />
</p>

<p>
<img src="https://img.shields.io/badge/Prisma-1f1410?style=for-the-badge&logo=prisma&logoColor=white" alt="Prisma" />
<img src="https://img.shields.io/badge/PostgreSQL-3d2b1f?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL" />
<img src="https://img.shields.io/badge/SQLite-6b4a33?style=for-the-badge&logo=sqlite&logoColor=white" alt="SQLite" />
<img src="https://img.shields.io/badge/Zod-8a5a36?style=for-the-badge&logo=zod&logoColor=white" alt="Zod" />
</p>

<p>
<img src="https://img.shields.io/badge/Leaflet-1f1410?style=for-the-badge&logo=leaflet&logoColor=white" alt="Leaflet" />
<img src="https://img.shields.io/badge/OpenStreetMap-3d2b1f?style=for-the-badge&logo=openstreetmap&logoColor=white" alt="OpenStreetMap" />
<img src="https://img.shields.io/badge/three.js-6b4a33?style=for-the-badge&logo=threedotjs&logoColor=white" alt="three.js" />
<img src="https://img.shields.io/badge/Web_Push-8a5a36?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Web Push" />
</p>

<p>
<img src="https://img.shields.io/badge/Kotlin-1f1410?style=for-the-badge&logo=kotlin&logoColor=white" alt="Kotlin" />
<img src="https://img.shields.io/badge/Android-3d2b1f?style=for-the-badge&logo=android&logoColor=white" alt="Android" />
<img src="https://img.shields.io/badge/Bluetooth_LE-6b4a33?style=for-the-badge&logo=bluetooth&logoColor=white" alt="Bluetooth LE" />
</p>

<p>
<img src="https://img.shields.io/badge/Vitest-1f1410?style=for-the-badge&logo=vitest&logoColor=white" alt="Vitest" />
<img src="https://img.shields.io/badge/GitHub_Actions-3d2b1f?style=for-the-badge&logo=githubactions&logoColor=white" alt="GitHub Actions" />
<img src="https://img.shields.io/badge/Vercel-6b4a33?style=for-the-badge&logo=vercel&logoColor=white" alt="Vercel" />
</p>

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
- APK masih prototipe dan sudah diuji oleh tim di ponsel (13 Desember 2026). Jangkauan Bluetooth bergantung pada kondisi sekitar.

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
