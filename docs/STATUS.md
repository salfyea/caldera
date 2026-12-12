# Status pengerjaan vs PRD

Status per tugas, cara menjalankan lokal, dan daftar kerja per orang: PRD **Bagian V** (`CALDERA_PRD_Lengkap_Tugas_Agents (3).md`).

Sudah ada dan lolos uji otomatis (vitest) serta uji manual lokal via curl: login + peran, token undangan, kejadian + anti-ganda + SHA-256, simulasi, SMS (mode simulasi), balasan YA/SUDAH, eskalasi menit 3/6, Peta Diam, Kabar Warga (sekali per perangkat), isian manual, ruas jalan, dropping 8 kategori, konfirmasi bantuan tiba (titik ambil tersembunyi sebelum konfirmasi), log audit, batas laju, rem kuota.

**Belum / butuh manusia** (jangan dianggap selesai):
1. Klien MAGMA + polling: login (query param), tiga endpoint awal, dan token terenkripsi SUDAH diuji ke API asli pada 12 Des (login 1x, kuota 7 panggilan). Perubahan baru untuk VAR historis dan kejadian dari `laporan_terakhir.rekomendasi` diuji dengan respons fiktif sesuai dokumentasi Postman, BELUM diuji ke API asli; tanpa Bearer token endpoint publik menjawab 401. Worker kini membentuk kejadian ACTUAL hanya setelah laporan VAR atau pesan CAP baru tersedia dan menahan SMS bila teks resmi utuh belum ada. Feed CAP publik dan satu detail Semeru diuji secara baca-saja tanpa mencetak teksnya; pemicu end-to-end belum diuji. `GET /api/var?code=SMR&start_date=2025-11-18&end_date=2025-11-20` (R1/R2) mengembalikan nama/kode, tanggal, nomor, level, rekomendasi utuh, dan tautan sumber. Dokumentasi publik tidak mencantumkan field periode; hasilnya `null` bila tidak ada. Polling 24 jam juga belum diuji. (Acan)
2. SMS ke HP nyata, webhook HTTPS, WireGuard: belum diuji. (Alifian)
3. Deploy VPS + HTTPS + systemd: belum. (Alifian)
4. Teks resmi simulasi Semeru 19 Nov 2025 (`data/simulasi/semeru-2025-11-19.json`): masih placeholder; salin apa adanya dari sumber publik. (Gian)
5. Notebook Colab dan `data/gis/opsi_titik_*.json`: kerangka dan angka PLACEHOLDER sintetis, bukan hasil analisis. (Gian)
6. Data dusun/kontak: sintetis. Nomor kontak palsu; ganti dengan HP anggota tim lewat CSV sebelum uji SMS.
7. Panduan (`src/content/panduan.ts`): teks sementara; gambar belum ada. (Ridho)
8. Fitur Sebaiknya/Bisa (Web Push, WMS KRB, latihan UJI + rapor, foto, persetujuan rencana, poster QR, dll.) tidak dikerjakan sesuai aturan prioritas.
9. Tidak ada klaim "AI-powered" di aplikasi. Penggunaan asisten AI dicatat di docs/AI.md.
10. Cek akhir: `gitleaks` sudah bersih untuk diff staged dan riwayat saat pemeriksaan (`docs/audit/gitleaks.txt`); `npm audit` masih 5 high + 1 moderate, butuh keputusan pembaruan mayor. README final, video, dan checklist A13 belum selesai.

**npm audit (`docs/audit/npm-audit.txt`)**: 5 high + 1 moderate, semuanya di dependensi transitif (`effect`, `deepmerge-ts` dari Prisma CLI; `postcss` dari Next). Perbaikannya butuh `--force` (perubahan besar), jadi sengaja belum dijalankan. Putuskan di T-36 dan catat alasannya di README.

Pilot: lihat `docs/PILOT.md` (Desa Sumberwuluh, replay 19 Nov 2025; kesediaan pilot belum dikonfirmasi).

SMS: di mode simulasi pesan tampil di "Kotak SMS simulasi" pada halaman Peta Diam, lengkap dengan tombol balas YA/SUDAH untuk demo tanpa HP.

Backend 12 Des: balasan SMS kini terikat pada kontak yang benar-benar mendapat kiriman untuk kejadian itu; kontak cadangan baru dapat menjawab setelah SMS eskalasi. Pengiriman yang terputus diulang per kontak, `Retry-After` disimpan lintas restart, dan admin dapat membaca log audit di `/admin/log`. Setelah mengambil perubahan skema, jalankan `npm run db:generate` dan `npm run db:push` pada basis data lokal/demo sebelum worker dinyalakan.
