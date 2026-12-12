# Status pengerjaan vs PRD

Status per tugas, cara menjalankan lokal, dan daftar kerja per orang: PRD **Bagian V** (`CALDERA_PRD_Lengkap_Tugas_Agents (3).md`).

Sudah ada dan lolos uji otomatis (vitest) serta uji manual lokal via curl: login + peran, token undangan, kejadian + anti-ganda + SHA-256, simulasi, SMS (mode simulasi), balasan YA/SUDAH, eskalasi menit 3/6, Peta Diam, Kabar Warga (sekali per perangkat), isian manual, ruas jalan, dropping 8 kategori, konfirmasi bantuan tiba (titik ambil tersembunyi sebelum konfirmasi), log audit, batas laju, rem kuota.

**Belum / butuh manusia** (jangan dianggap selesai):
1. Klien MAGMA + polling: login (query param), jalur endpoint v2, dan pemetaan status-date + ven/latest sudah mengikuti dokumentasi Postman publik, dan SUDAH terbukti jalan ke server asli (12 Des: login 1x, token tersimpan terenkripsi, tiga endpoint masuk cache, kuota 7 panggilan). Belum diuji: polling 24 jam. Teks kejadian ACTUAL disusun dari field resmi (nama, level, status, tanggal), belum teks VAR/rekomendasi kata per kata. (Acan)
2. SMS ke HP nyata, webhook HTTPS, WireGuard: belum diuji. (Alifian)
3. Deploy VPS + HTTPS + systemd: belum. (Alifian)
4. Teks resmi simulasi Semeru 19 Nov 2025 (`data/simulasi/semeru-2025-11-19.json`): masih placeholder; salin apa adanya dari sumber publik. (Gian)
5. Notebook Colab dan `data/gis/opsi_titik_*.json`: kerangka dan angka PLACEHOLDER sintetis, bukan hasil analisis. (Gian)
6. Data dusun/kontak: sintetis. Nomor kontak palsu; ganti dengan HP anggota tim lewat CSV sebelum uji SMS.
7. Panduan (`src/content/panduan.ts`): teks sementara; gambar belum ada. (Ridho)
8. Fitur Sebaiknya/Bisa (Web Push, WMS KRB, latihan UJI + rapor, foto, persetujuan rencana, poster QR, dll.) tidak dikerjakan sesuai aturan prioritas.
9. Tidak ada klaim "AI-powered" di aplikasi. Penggunaan asisten AI dicatat di docs/AI.md.
10. Cek akhir: `gitleaks`, `npm audit` ulang, README final, video, checklist A13.

**npm audit (`docs/audit/npm-audit.txt`)**: 5 high + 1 moderate, semuanya di dependensi transitif (`effect`, `deepmerge-ts` dari Prisma CLI; `postcss` dari Next). Perbaikannya butuh `--force` (perubahan besar), jadi sengaja belum dijalankan. Putuskan di T-36 dan catat alasannya di README.

Pilot: lihat `docs/PILOT.md` (Desa Sumberwuluh, replay 19 Nov 2025; kesediaan pilot belum dikonfirmasi).

SMS: di mode simulasi pesan tampil di "Kotak SMS simulasi" pada halaman Peta Diam, lengkap dengan tombol balas YA/SUDAH untuk demo tanpa HP.
