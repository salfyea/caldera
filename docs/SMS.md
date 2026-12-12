# SMS

Kode: `src/lib/sms/`. Mode lewat `SMS_MODE`:
- `simulasi` (bawaan): tidak ada SMS keluar; pesan dicatat (nomor tersamar). Dipakai untuk tes dan pengembangan.
- `gateway`: `POST {SMS_GATEWAY_URL}/message` ke SMS Gateway for Android (capcom6, Apache-2.0) mode Local Server, basic auth dari `.env`. 1 SMS per 2 detik.

Webhook balasan: daftarkan di HP `POST /webhooks` `{"id":"caldera-in","url":"https://<domain>/api/sms/webhook?k=<SMS_WEBHOOK_SECRET>","event":"sms:received"}`.
Balasan: `YA KODE` = diterima, `SUDAH KODE` = diumumkan; hanya nomor terdaftar. Rahasia salah atau nomor asing: tetap 200, dicatat di lini waktu tanpa nomor penuh.

BELUM DIUJI dengan HP nyata. Yang perlu dicatat saat uji (Alifian): jumlah bagian SMS untuk teks resmi terpanjang dan apakah sampai utuh (A15.1). Opsi jaringan (WireGuard dsb): lihat AGENTS.md B7.
