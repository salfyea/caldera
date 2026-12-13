# Keamanan: route, peran, skema, batas laju

Semua route memakai `api()` (format galat B5) dan memeriksa peran di server. Cek ulang di T-28.

| Route | Peran / akses | Validasi | Batas laju |
|---|---|---|---|
| POST /api/auth/login | publik | Zod email+sandi | 5/menit per IP+email |
| GET/POST /api/auth/demo | publik, **hanya bila `LOGIN_DEMO=1`** dan semua kanal pesan masih simulasi; hanya akun sintetis | Zod peran | POST 20/menit per IP |
| POST /api/auth/logout, GET /api/auth/saya | sesi | - | - |
| GET /api/status | R1,R2,R3,R6 | - | - |
| GET /api/var | R1,R2 | Zod kode gunung, tanggal, rentang maks 31 hari, halaman; respons disimpan di cache 30 menit | rem kuota MAGMA |
| GET /api/admin/audit | R1 | Zod jumlah 1–100 dan cursor | - |
| GET /api/kejadian, /api/kejadian/:id | R1,R2 | - | - |
| POST /api/simulasi/putar | R1,R2 | Zod regex skenarioId, berkas dari `data/simulasi/` | - |
| POST /api/kejadian/:id/kirim | R1,R2 | Zod dusun[] | - |
| POST /api/kejadian/:id/dusun/:kode/petugas-dikirim | R2 | - | - |
| POST /api/sms/webhook | rahasia `?k=` (timingSafeEqual) | Zod payload | 120/menit per IP |
| POST /api/undangan | R1,R3 | Zod | - |
| GET/POST /api/kades/:token(+/tanda, /isian-manual, /dropping/:id/konfirmasi) | token undangan (hash, 7 hari, dusunnya saja) | Zod, jumlah ≤ jumlah rumah | 60/menit per IP |
| GET /api/peta-diam/:id | R1,R2 | - | - |
| Halaman `/mulai` | publik, hanya nama dan kode dusun | - | - |
| GET /api/warga/:kode/notifikasi, POST /api/warga/:kode/push | publik | alamat push hanya dari layanan push dikenal | 60 dan 10/menit per IP |
| GET /api/push/key | publik (kunci publik saja) | - | - |
| GET /api/warga/:kode, POST /api/warga/:kode/baca | publik | UUID perangkat, Zod | 60 dan 30/menit per IP |
| POST /api/uji/sms | R1,R3 | Zod | - |
| GET/POST /api/ruas | GET R2,R3; POST R2 | Zod, sumber 3-100, waktu tidak di masa depan | - |
| GET /api/opsi-titik/preview | R2, hanya baca, `no-store` | pilihan skenario dan opsi dari daftar tetap | - |
| GET /api/opsi-titik | R2 | regex skenario | - |
| GET/POST /api/dropping, POST /api/dropping/:id/konfirmasi | GET R1,R2,R3,R6; POST R2,R6; konfirmasi R1,R3 | Zod: kategori unik, 1..10.000, LAINNYA wajib keterangan ≤ 50 | - |
| GET /api/desa/dusun | R1,R2,R3 | - | - |
| GET /api/admin/kuota | R1 | - | - |
| GET /api/sms/simulasi | R1,R2,R3 | - | - |
| POST /api/simulasi/balas | R1,R2 | Zod | - |

Halaman `/admin`, `/bpbd`, `/desa`, `/relawan` dijaga `src/middleware.ts` (tanpa login dialihkan ke `/login`).

- Sandi: Argon2id. Sesi: cookie httpOnly, sameSite=lax, secure di produksi, 8 jam, ditandatangani HMAC (`SESSION_SECRET`).
- Token undangan: 32 byte acak, hanya sha256 di DB, dibandingkan konstan-waktu.
- Token MAGMA: AES-256-GCM di DB (`TOKEN_ENC_KEY`), tidak pernah dicetak. Klien MAGMA hanya di server (`server-only`).
- Nomor HP di log disamarkan. Akun warga (untuk absen) menyimpan nama panggilan, nomor HP, dan dusun atas persetujuan; PIN disimpan sebagai hash argon2; warga bisa menghapus akunnya. Lokasi warga hanya disimpan bila warga menekan minta tolong (satu titik, hilang setelah ditangani, diabaikan setelah 24 jam, disamarkan ±100 m selama masuk demo aktif). Posisi petugas hanya dibagikan bila petugas menekan tombolnya, berlaku 30 menit. Nomor hanya dilihat kepala dusun dan BPBD, dan disamarkan selama masuk demo aktif. Nomor belum diverifikasi dengan OTP.
- Batas laju di memori (satu proses). Kalau web dijalankan multi-proses, pindahkan ke penyimpanan bersama.
