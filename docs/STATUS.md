# Status pengerjaan vs PRD

Sudah ada dan lolos uji otomatis (vitest) serta uji manual lokal via curl: login + peran, token undangan, kejadian + anti-ganda + SHA-256, simulasi, SMS (mode simulasi), balasan YA/SUDAH, eskalasi menit 3/6, Peta Diam, Kabar Warga (sekali per perangkat), isian manual, ruas jalan, dropping 8 kategori, konfirmasi bantuan tiba (titik ambil tersembunyi sebelum konfirmasi), log audit, batas laju, rem kuota.

**Belum / butuh manusia** (jangan dianggap selesai):
1. Klien MAGMA + polling: kode ada dan diuji dengan mock, tetapi jalur endpoint (`MAGMA_PATH_*`) dan pemetaan bentuk respons ke teks resmi belum diisi. Tanpa itu worker tidak membuat kejadian ACTUAL. (Acan, dengan dokumentasi resmi.)
2. SMS ke HP nyata, webhook HTTPS, WireGuard: belum diuji. (Alifian)
3. Deploy VPS + HTTPS + systemd: belum. (Alifian)
4. Teks resmi simulasi Semeru 2021 (`data/simulasi/`): masih placeholder; salin apa adanya dari sumber publik. (Gian)
5. Notebook Colab dan `data/gis/opsi_titik_*.json`: kerangka dan angka PLACEHOLDER sintetis, bukan hasil analisis. (Gian)
6. Data dusun/kontak: sintetis. Nomor kontak palsu; ganti dengan HP anggota tim lewat CSV sebelum uji SMS.
7. Panduan (`src/content/panduan.ts`): teks sementara; gambar belum ada. (Ridho)
8. Fitur Sebaiknya/Bisa (Web Push, WMS KRB, latihan UJI + rapor, foto, persetujuan rencana, poster QR, dll.) tidak dikerjakan sesuai aturan prioritas.
9. Tidak ada klaim "AI-powered" di aplikasi. Penggunaan asisten AI dicatat di docs/AI.md.
10. Cek akhir: `gitleaks`, `npm audit` ulang, README final, video, checklist A13.

**npm audit (`docs/audit/npm-audit.txt`)**: 5 high + 1 moderate, semuanya di dependensi transitif (`effect`, `deepmerge-ts` dari Prisma CLI; `postcss` dari Next). Perbaikannya butuh `--force` (perubahan besar), jadi sengaja belum dijalankan. Putuskan di T-36 dan catat alasannya di README.
