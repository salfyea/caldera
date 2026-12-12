# Notifikasi dan operasi CALDERA

## Bentuk produk

Halaman warga `/w/[kodeDusun]` dan kepala dusun `/k/[token]` adalah PWA yang dapat dipasang dari browser ke layar utama HP. Admin, BPBD, dan desa memakai dashboard web. Ini bukan aplikasi native Android/iOS. Push PWA bekerja setelah pengguna memasang/membuka situs pada browser yang mendukung, menekan **Aktifkan push di HP ini**, dan memberi izin. iPhone memerlukan web app yang ditambahkan ke Home Screen (iOS/iPadOS 16.4+). Getaran dan notifikasi yang menetap merupakan permintaan ke OS; pengguna/OS dapat mematikan atau mengabaikannya. Jangan mengandalkan push sebagai satu-satunya jalur darurat.

## Alur

1. Worker mengambil perubahan MAGMA/CAP. Kejadian ACTUAL hanya dapat diteruskan bila teks rekomendasi resmi utuh tersedia. Teks disimpan bersama SHA-256, sumber, status, dan log audit.
2. Kejadian menjadwalkan inbox dan push untuk warga per dusun, serta akun BPBD/desa/admin. Pengiriman awal ke kepala dusun dan relawan menjadwalkan inbox, push, SMS, serta email/WhatsApp bila diaktifkan. Eskalasi menjadwalkan kontak cadangan.
3. Worker memproses antrean push/email/WhatsApp tiap 15 detik. SMS tetap memakai jalur prioritas yang sudah ada. Status tiap kanal: `PENDING`, `SENDING`, `SENT`, `SIMULATED`, `WAITING`, `FAILED`. Lima kegagalan berakhir di `FAILED`. Lihat `/admin/pengiriman` dan `/admin/log`.
4. Kepala dusun dapat membalas SMS `YA KODE` / `SUDAH KODE` atau memakai tombol web. Eskalasi berjalan pada batas waktu `.env`.

`SENT` berarti gateway menerima permintaan, bukan bukti pesan sudah muncul di perangkat. `SIMULATED` berarti tidak ada pengiriman keluar. `WAITING` berarti belum ada langganan push atau konfigurasi layanan, atau sedang menunggu percobaan ulang.

## Konfigurasi

Salin `.env.example` ke `.env` pada server, isi rahasia di sana, dan jangan commit. Jalankan `npm ci`, `npm run db:generate`, `npm run db:push`, `npm run seed` (hanya saat membuat lingkungan demo baru), `npm run build`, lalu jalankan **dua proses**: `npm run start` dan `npm run worker`. Pakai HTTPS dan `PUBLIC_BASE_URL=https://...`. Jangan menjalankan seed ulang pada data operasi. Buat VAPID dengan `npx web-push generate-vapid-keys`; isi `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT=mailto:alamat-admin-valid`. Jaga kunci VAPID tetap sama setelah perangkat berlangganan.

- SMS: `SMS_MODE=gateway`, `SMS_GATEWAY_URL`, `SMS_GATEWAY_USER`, `SMS_GATEWAY_PASS`, `SMS_WEBHOOK_SECRET`; gateway Android yang telah dipakai proyek. Uji kirim dan balasan dari nomor sungguhan sebelum operasi.
- Email Resend: `EMAIL_DRIVER=resend`, `RESEND_API_KEY`, `EMAIL_FROM` dari domain terverifikasi.
- Email Gmail: `EMAIL_DRIVER=smtp`, `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=465`, `SMTP_USER`, `SMTP_PASS` berisi App Password, `EMAIL_FROM`. Akun perlu 2-Step Verification. Gunakan akun organisasi dan perhatikan batas pengiriman.
- WhatsApp otomatis WPPConnect Server: pasang server dari repo resminya, sambungkan sesi dengan QR, lalu isi `WA_DRIVER=wppconnect`, `WPP_BASE_URL`, `WPP_SESSION`, `WPP_TOKEN`. Batasi akses WPPConnect ke jaringan privat. Ini otomasi WhatsApp Web tidak resmi; akun bisa dibatasi atau sesi terputus. Pantau status dan jangan jadikan jalur tunggal.
- WhatsApp resmi Meta: `WA_DRIVER=meta`, `META_WA_TOKEN`, `META_WA_PHONE_ID`, `META_WA_TEMPLATE`, `META_WA_LANGUAGE`. Template yang disetujui harus punya **satu variabel body** untuk pesan lengkap. Verifikasi izin, template, dan opt-in penerima di Meta sebelum mengaktifkannya. Meta dapat menolak teks panjang atau template di luar aturan.
- WhatsApp manual: pada `/admin/pengiriman`, tombol **Buka WhatsApp** mengisi nomor dan pesan. Petugas harus menekan **Kirim** di WhatsApp. `wa.me` tidak dapat mengirim otomatis tanpa interaksi.

Email hanya dijadwalkan untuk alamat yang tersedia. WhatsApp otomatis hanya dijadwalkan untuk kontak yang mengaktifkan persetujuan pada halaman kepala dusun. SMS ke nomor terdaftar tetap berjalan terpisah. Warga anonim hanya mendapat inbox dan push per dusun.

## Batas sebelum produksi

- Basis data saat ini SQLite untuk demo satu mesin. Migrasikan skema dan data ke PostgreSQL, buat migrasi terkontrol, backup, dan uji restore sebelum menempatkan beberapa replika/worker. Jangan menjalankan `prisma db push` sebagai migrasi produksi berulang.
- Gateway SMS, SMTP/Resend, WPPConnect/Meta, dan Web Push belum bisa dibuktikan end-to-end tanpa akun, perangkat, izin notifikasi, domain HTTPS, dan nomor tujuan nyata. Pantau status `SENT` dengan delivery receipt jika gateway mendukungnya.
- Data titik kumpul pada halaman warga saat ini dibuat dari koordinat dusun oleh modul lain; harus diganti dengan titik resmi yang disetujui BPBD sebelum penggunaan publik.
- Kunci MAGMA yang pernah dibagikan di chat perlu dirotasi. Pastikan MAGMA login berhasil dan rekomendasi resmi utuh lolos sebelum mengaktifkan kejadian ACTUAL.
