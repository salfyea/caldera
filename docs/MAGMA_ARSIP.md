# Arsip VAR Semeru untuk demo lokal

Tim menyediakan respons VAR JSON historis. Simpan berkas di `data/privat/var-smr-2025-11-18_20.json` (diabaikan Git), lalu isi `.env`:

```dotenv
MAGMA_OFFLINE_SNAPSHOT=data/privat/var-smr-2025-11-18_20.json
```

Dengan variabel ini, worker tetap menjalankan SMS, eskalasi, dan antrean notifikasi, tetapi **tidak memanggil MAGMA ataupun feed CAP**. `GET /api/var` membaca arsip dan menyaring tanggal yang diminta. `GET /api/status` menampilkan laporan terakhir yang ditemukan di arsip dengan `atribusi.segar=false`. Tombol simulasi untuk 19 November 2025 memakai teks rekomendasi dari laporan tanggal tersebut secara utuh; status kejadian tetap **SIMULASI**. Arsip historis tidak otomatis membuat kejadian ACTUAL atau mengirim peringatan nyata.

Jika akan mengaktifkan polling langsung, hapus `MAGMA_OFFLINE_SNAPSHOT` dari `.env`, pastikan kredensial server valid, lalu mulai ulang worker. Klien akan `POST /api/login/stakeholder` dengan App ID dan Secret Key hanya saat perlu login; respons `token` disimpan terenkripsi dan dipakai sebagai Bearer. Klaim login di database menjaga batas satu percobaan per jam juga saat ada lebih dari satu proses. Jangan hapus token tersimpan hanya untuk mencoba login ulang.

Untuk arsip yang diterima saat ini, 14 baris mencakup 18–21 November 2025. Permintaan 18–20 November menghasilkan 9 laporan; seluruh periode dibaca dari deskripsi berbagi resmi. Field `laporan_terakhir.periode` tidak ada dalam file ini, sehingga periode hanya ditampilkan bila tertulis eksplisit di respons. Tautan sumber per laporan ikut dikembalikan agar bisa diperiksa. Data ini historis dan tidak boleh ditampilkan sebagai kondisi gunung saat ini.
