# Daftar komponen dan lisensi

Runtime (dicek dari metadata paket npm, 12 Des 2026; verifikasi ulang di T-36).

| Nama | Versi | Sumber | Lisensi |
|---|---|---|---|
| Next.js | 15.x | npm `next` | MIT |
| React, React DOM | 19.x | npm | MIT |
| Zod | 4.x | npm `zod` | MIT |
| fast-xml-parser | 5.12.1 | npm `fast-xml-parser` | MIT |
| Prisma Client | 6.x | npm `@prisma/client` | Apache-2.0 |
| Leaflet | 1.9.x | npm `leaflet` | BSD-2-Clause |
| @node-rs/argon2 | 2.x | npm | MIT |
| server-only | 0.0.1 | npm | MIT |
| nodemailer | 10.x | npm `nodemailer` | MIT-0 |
| web-push | 4.x | npm `web-push` | MPL-2.0 |
| SQLite (via Prisma, di laptop) | - | sqlite.org | Domain publik |
| PostgreSQL (demo daring) | - | postgresql.org | PostgreSQL License |

Dev: TypeScript (Apache-2.0), Prisma CLI (Apache-2.0), tsx (MIT), Vitest (MIT).

Aset yang ikut dalam repo (ditambahkan 12 Des 2026):

| Nama | Lokasi | Sumber | Lisensi |
|---|---|---|---|
| Plus Jakarta Sans, JetBrains Mono | `public/fonts/` | Google Fonts | SIL OFL 1.1 (`public/fonts/LISENSI.txt`) |
| Three.js 0.187 (`@types/three` untuk pengembangan) | `src/components/Dunia3D.tsx` | npm `three` | MIT |
| Maskot Kenti, logo, dan ikon garis | `public/kenti/`, `src/components/Ikon.tsx` | Buatan untuk CALDERA (kanvas desain tim, dibantu AI; lihat `docs/AI.md`) | Milik tim CALDERA |

Aplikasi Android CALDERA Cari (`android/`, tanpa pustaka pihak ketiga di dalam APK selain pustaka standar Kotlin):

| Nama | Versi | Pemakaian | Lisensi |
|---|---|---|---|
| Kotlin (kompilator dan pustaka standar) | 2.0.21 | Bahasa aplikasi | Apache-2.0 |
| Android Gradle Plugin | 8.5.2 | Alat bangun | Apache-2.0 |
| Gradle | 8.9 | Alat bangun | Apache-2.0 |
| JUnit | 4.13.2 | Tes, tidak ikut APK | EPL-1.0 |
| Android SDK | API 34 | Alat bangun di GitHub Actions | Ketentuan Android SDK (Google) |
| Eclipse Temurin JDK | 17 | Alat bangun di GitHub Actions | GPL-2.0 dengan Classpath Exception |
| actions/checkout, setup-java, upload-artifact, gradle/actions | v4 | GitHub Actions | MIT |

Sumber data dan alat eksternal:

| Nama | Pemakaian | Sumber | Ketentuan |
|---|---|---|---|
| OpenStreetMap | Ubin peta, titik permukiman, geometri ruas Gladak Perak | openstreetmap.org | ODbL; atribusi © OpenStreetMap contributors |
| MAGMA Indonesia API | Status, VAR, VEN, CAP | PVMBG, Badan Geologi | Ketentuan lomba dan NDA panitia; token hanya di server |
| SMS Gateway for Android | Pengiriman SMS cadangan (tidak diaktifkan) | github.com/capcom6/android-sms-gateway | Apache-2.0 |
| Vercel | Hosting demo (deploy otomatis dari `main`) | vercel.com | Layanan proprietary; alternatif open source: VPS (PRD P8). Perlu izin panitia |
| Prisma Postgres | Basis data deployment Vercel (laptop tetap SQLite) | prisma.io/postgres | Layanan terkelola; alternatif open source: PostgreSQL sendiri |
| Siaran pers Kementerian ESDM, 19 Nov 2025 | Teks replay bila arsip VAR tidak ada | esdm.go.id | Disalin apa adanya dengan sumber |
| Google Open Buildings V3 | Deteksi bangunan untuk peta usulan titik bantuan | sites.research.google/open-buildings | CC BY 4.0 |
| GEM-15 v1.1 | Kemiringan untuk waktu tempuh | Google | CC BY 4.0; atribusi "This dataset is produced by Google" |
| Batas desa BIG | Garis batas di peta usulan | Badan Informasi Geospasial | **Izin sebar ulang belum diverifikasi** |
| Buku Saku Tanggap Tangkas Tangguh Menghadapi Bencana (BNPB, 2017) | Daftar tas siaga dan langkah saat erupsi di `/siaga` | BNPB | Diringkas dengan menyebut sumber; **izin pakai belum ditanyakan** |
