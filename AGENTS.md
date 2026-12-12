# AGENTS.md: CALDERA

> **Status terkini dan daftar kerja berikutnya:** baca Bagian V di `CALDERA_PRD_Lengkap_Tugas_Agents (3).md` sebelum mulai. Untuk keadaan kode, Bagian V yang menang.

## B1. Ringkasan proyek untuk agen

CALDERA adalah PWA Next.js untuk satu kabupaten demo (lereng Semeru) dengan tiga fase: **pra** (latihan cara pakai, SMS uji), **saat** (kejadian dari data resmi MAGMA → SMS ke kepala dusun → balasan YA/SUDAH → eskalasi → Peta Diam → Kabar Warga), **pasca** (status ruas jalan dari BPBD, 3 opsi titik distribusi hasil Colab, geotag dropping, konfirmasi tiba, titik ambil untuk warga). Detail fitur dan kriteria penerimaan: Bagian A7. Aturan produk: Bagian A8.

## B2. Stack (semua open source)

| Lapisan | Pilihan | Lisensi | Catatan |
|---|---|---|---|
| Web + BFF | Next.js (App Router) + TypeScript, PWA | MIT | Route handler di `src/app/api/**` |
| Worker | Proses Node terpisah (`worker/index.ts`, dijalankan `tsx` atau hasil build) dikelola systemd/pm2 | MIT | Polling MAGMA + tick eskalasi tiap 15 detik. **Bukan** fungsi serverless |
| DB | PostgreSQL + PostGIS. **Status 12 Des malam: repo memakai SQLite** (cadangan yang diizinkan; lihat PRD Bagian V3) | PostgreSQL License | Akses lewat Prisma (Apache-2.0) |
| Validasi | Zod | MIT | Skema dipakai bersama server dan klien (`src/lib/schema/`) |
| Hash sandi | `@node-rs/argon2` atau `bcryptjs` | MIT | Argon2id lebih disukai |
| Peta | **Leaflet langsung** + ubin OSM + GeoJSON | BSD-2-Clause | **Jangan pakai `react-leaflet`**: lisensinya Hippocratic-2.1 (dicek di npm 12 Des), bukan lisensi OSI. Bungkus Leaflet sendiri di komponen client |
| Web Push (Sebaiknya) | `web-push` + VAPID | MPL-2.0 | Tanpa SDK Firebase |
| SMS | SMS Gateway for Android (capcom6) di HP Android tim | Apache-2.0 | Lihat B7 untuk mode server |
| QR (Bisa) | Pembuat/pemindai QR open source | Cek saat dipakai | Poster dan kupon |
| Analisis jalan | Python di Colab: OSMnx, NetworkX, GeoPandas; QGIS untuk cek | MIT / BSD / GPL (QGIS hanya alat) | Hasil disimpan sebagai GeoJSON + CSV di `data/gis/` |
| HTTPS | Caddy (otomatis Let's Encrypt) di satu VPS | Apache-2.0 | |
| Audit | `npm audit`, `pip-audit`, `gitleaks` | | Hasil di `docs/audit/` |

## B3. Struktur repo (usulan)

```
caldera/
├─ AGENTS.md                # bagian B ini
├─ CLAUDE.md                # "Baca AGENTS.md"
├─ README.md                # T-35 (Ridho)
├─ .env.example             # semua nama variabel, nilai kosong
├─ .gitignore               # .env*, data/cache/, *.sqlite, node_modules
├─ prisma/
│  ├─ schema.prisma         # B6 (Acan)
│  └─ seed.ts               # impor data sintetis
├─ worker/
│  ├─ index.ts              # loop polling + eskalasi
│  └─ jadwal.ts             # interval per endpoint (A9.1)
├─ src/
│  ├─ app/
│  │  ├─ login/             # SYS-01
│  │  ├─ bpbd/              # dasbor R2: peta-diam, kejadian, ruas, opsi-titik, dropping
│  │  ├─ desa/              # dasbor R3: dusun, kontak, uji SMS, konfirmasi bantuan
│  │  ├─ relawan/           # R6: dropping
│  │  ├─ admin/             # R1: kuota, log, simulasi
│  │  ├─ k/[token]/         # halaman kepala dusun (R4/R5): kabar, toa, bagikan, isian
│  │  ├─ w/[kodeDusun]/     # Kabar Warga (R8), publik
│  │  └─ api/**             # kontrak B5
│  ├─ components/           # Atribusi, Merek, Ikon, PetaLeaflet, TombolBesar, ...
│  ├─ lib/
│  │  ├─ magma/             # SERVER ONLY: client.ts, quota.ts, cache.ts, kejadian.ts
│  │  ├─ sms/               # gateway.ts (kirim), parse.ts (YA/SUDAH), format.ts
│  │  ├─ auth/              # sesi, cekPeran(), token undangan
│  │  ├─ schema/            # Zod
│  │  ├─ audit.ts
│  │  ├─ atribusi.ts        # bangun objek atribusi + cek segar
│  │  └─ db.ts
│  └─ mocks/                # data contoh JSON B5 (T-02) untuk front-end
├─ public/
│  ├─ manifest.webmanifest
│  ├─ sw.js                 # service worker (luring + push)
│  └─ panduan/              # gambar panduan T-19
├─ data/
│  ├─ sintetis/             # dusun.csv, kontak.csv (fiktif), akun.csv
│  ├─ simulasi/             # skenario Semeru historis (lihat aturan NDA B8)
│  └─ gis/                  # koridor.geojson, ruas.geojson, permukiman.geojson, opsi_titik.csv, skenario_*.geojson
├─ notebooks/
│  └─ pasca_jaringan_jalan.ipynb   # T-21
└─ docs/
   ├─ audit/                # npm-audit.txt, pip-audit.txt, gitleaks.txt
   ├─ KOMPONEN.md           # daftar komponen + lisensi
   └─ AI.md                 # asisten AI yang dipakai + kegunaan (wajib lomba)
```

## B4. Variabel lingkungan (`.env.example`)

```dotenv
# Aplikasi
PUBLIC_BASE_URL=            # https://domain-demo
DATABASE_URL=
SESSION_SECRET=             # 32+ byte acak
TOKEN_ENC_KEY=              # 32 byte base64, untuk enkripsi token MAGMA di DB (AES-256-GCM)

# MAGMA API (hanya server)
MAGMA_BASE_URL=
MAGMA_APP_ID=
MAGMA_SECRET_KEY=
MAGMA_GUNUNG_DEMO=          # kode gunung demo
QUOTA_MAX_PER_MIN=50
QUOTA_MAX_PER_DAY=4500
QUOTA_SOFT_STOP_PCT=80

# SMS gateway
SMS_GATEWAY_URL=            # alamat API gateway (lokal/privat)
SMS_GATEWAY_USER=
SMS_GATEWAY_PASS=
SMS_WEBHOOK_SECRET=         # rahasia bersama untuk /api/sms/webhook

# Eskalasi (menit)
ESKALASI_MENIT_CADANGAN=3
ESKALASI_MENIT_BPBD=6

# Web Push (Sebaiknya)
VAPID_PUBLIC_KEY=
VAPID_PRIVATE_KEY=
VAPID_SUBJECT=mailto:
```
Nilai asli **hanya** di `.env` lokal dan di VPS. Tidak pernah di repo, chat grup, dokumen, atau prompt AI.

## B5. Kontrak API dengan contoh JSON (draf T-02)

Semua contoh di bawah **fiktif**. Teks resmi diganti `"<TEKS RESMI CONTOH, FIKTIF>"`; jangan pernah mengganti dengan respons asli MAGMA di repo.

**Objek bersama**

```json
// Atribusi: wajib di setiap jawaban yang memuat data MAGMA
"atribusi": {
  "sumber": "MAGMA Indonesia, PVMBG",
  "waktuData": "2026-12-12T10:00:00+07:00",
  "diambilPada": "2026-12-12T10:00:42+07:00",
  "keterangan": "CALDERA bukan kanal peringatan resmi PVMBG",
  "segar": true,
  "simulasi": false
}
// Galat standar
{ "error": { "kode": "VALIDASI", "pesan": "jumlah melebihi jumlah rumah", "field": "jumlahRumah" } }
```
Kode galat: `VALIDASI` 400, `TIDAK_LOGIN` 401, `DILARANG` 403, `TIDAK_ADA` 404, `TERLALU_SERING` 429, `SERVER` 500.

**Status warna Peta Diam** (enum dipakai semua bagian): `BELUM_DIKIRIM` (abu-abu), `DITERIMA` (biru muda, 1 centang), `DIUMUMKAN` (biru tua, 2 centang), `DIAM` (ungu, tanda seru). Warna hex usulan: abu `#9CA3AF`, biru muda `#60A5FA`, biru tua `#1E3A8A`, ungu `#7C3AED`.

**POST /api/auth/login**
```json
// req
{ "email": "rina.bpbd@contoh.id", "sandi": "********" }
// res 200 (set-cookie sesi httpOnly, secure, sameSite=lax, 8 jam)
{ "akun": { "id": "a_01", "peran": "R2", "nama": "Rina (fiktif)" } }
```

**GET /api/status**
```json
{
  "gunung": { "kode": "SMR", "nama": "Semeru" },
  "status": { "teksResmi": "<TEKS STATUS CONTOH, FIKTIF>", "berlakuSejak": "2026-12-12T09:00:00+07:00" },
  "varTerakhir": { "teksResmi": "<TEKS VAR CONTOH, FIKTIF>", "rekomendasiResmi": "<TEKS REKOMENDASI CONTOH, FIKTIF>", "periode": "2026-12-12 06:00-12:00 WIB" },
  "atribusi": { "...": "lihat objek bersama" }
}
```

**GET /api/kejadian/:id**
```json
{
  "id": "kj_01", "kode": "KQ7M", "status": "SIMULASI",
  "sumber": "status-date", "teksResmi": "<TEKS RESMI CONTOH, FIKTIF>",
  "sha256": "9f2c...e1", "dibuatPada": "2026-12-12T10:01:00+07:00",
  "tanggalAsliData": "2025-11-19",
  "lini": [
    { "waktu": "2026-12-12T10:01:05+07:00", "jenis": "SMS_TERKIRIM", "dusun": "DSN01", "ke": "KADUS" },
    { "waktu": "2026-12-12T10:02:10+07:00", "jenis": "DITERIMA", "dusun": "DSN01", "jalur": "SMS" },
    { "waktu": "2026-12-12T10:04:05+07:00", "jenis": "ESKALASI_CADANGAN", "dusun": "DSN02" }
  ],
  "atribusi": { "...": "..." }
}
```

**POST /api/simulasi/putar** `{ "skenarioId": "semeru-2025-11-19" }` → `{ "kejadianId": "kj_01" }`

**POST /api/kejadian/:id/kirim** `{ "dusun": ["DSN01","DSN02"] }` (kosong = semua sesuai urutan kirim) → `{ "terjadwal": 12 }`

**POST /api/sms/webhook** (dari HP gateway; lihat B7 untuk rahasia bersama)
```json
{ "id": "evt_1", "event": "sms:received", "deviceId": "dev_1",
  "payload": { "messageId": "msg_1", "sender": "+62812xxxxxxx", "message": "YA KQ7M", "receivedAt": "2026-12-12T10:02:10.000+07:00" } }
```
→ `200 { "ok": true }` selalu (jangan bocorkan apakah nomor terdaftar); hasil parsing dicatat di lini waktu atau log "SMS_TIDAK_DIKENAL".

**GET /api/kades/:token**
```json
{
  "dusun": { "kode": "DSN01", "nama": "Dusun Contoh Satu", "jumlahRumah": 84 },
  "peran": "R4",
  "kejadianAktif": {
    "id": "kj_01", "kode": "KQ7M", "status": "SIMULASI", "teksResmi": "<TEKS RESMI CONTOH, FIKTIF>",
    "sha256": "9f2c...e1", "tandaSaya": "DITERIMA",
    "naskahToa": { "pembuka": "Perhatian, warga Dusun Contoh Satu. Berikut kabar resmi dari PVMBG.", "penutup": "Sekali lagi, ini kabar resmi dari PVMBG. Ikuti arahan petugas BPBD dan perangkat desa." },
    "tautanWarga": "https://domain/w/DSN01?k=kj_01",
    "teksBagikanWa": "[CALDERA] SIMULASI, BUKAN STATUS RESMI ... <TEKS RESMI CONTOH, FIKTIF> ... Sumber: MAGMA Indonesia, PVMBG ... https://domain/w/DSN01?k=kj_01"
  },
  "isianManual": { "jumlahRumah": 6, "waktu": "2026-12-12T10:06:00+07:00" },
  "atribusi": { "...": "..." }
}
```
Kalimat pembuka/penutup Naskah Toa **tidak boleh** menafsir status (tanpa "bahaya", "aman", "segera mengungsi" kecuali kata itu ada di teks resmi).

**POST /api/kades/:token/tanda** `{ "kejadianId": "kj_01", "jenis": "DITERIMA" | "DIUMUMKAN" }` → `{ "ok": true, "tandaSaya": "DIUMUMKAN" }`

**POST /api/kades/:token/isian-manual** `{ "kejadianId": "kj_01", "jumlahRumah": 6 }` → 400 kalau bukan bilangan bulat ≥ 0 atau > jumlahRumah dusun.

**GET /api/peta-diam/:kejadianId** (GeoJSON)
```json
{ "type": "FeatureCollection",
  "features": [ { "type": "Feature", "geometry": { "type": "Point", "coordinates": [112.92, -8.16] },
    "properties": { "kode": "DSN01", "nama": "Dusun Contoh Satu", "status": "DIUMUMKAN", "urutanKirim": 1,
      "diAreaCap": true, "labelKrb": "<LABEL DARI my-location>", "jumlahRumah": 84,
      "bacaWarga": 23, "isianManual": 6, "perluDidatangi": false } } ],
  "atribusi": { "...": "..." } }
```
`bacaWarga` < 3 dikirim sebagai `"<3"` (string) supaya tidak bisa menebak individu.

**GET /api/warga/:kodeDusun**
```json
{ "dusun": { "kode": "DSN01", "nama": "Dusun Contoh Satu" },
  "kabar": { "kejadianId": "kj_01", "status": "SIMULASI", "teksResmi": "<TEKS RESMI CONTOH, FIKTIF>", "sha256": "9f2c...e1" },
  "titikKumpul": [ { "nama": "Titik kumpul yang ditetapkan BPBD: Balai Dusun (fiktif)", "lat": -8.15, "lng": 112.93 } ],
  "titikAmbil": [ { "id": "dr_01", "nama": "Titik ambil yang dikonfirmasi petugas desa: Pos Ronda RT 2 (fiktif)", "lat": -8.17, "lng": 112.94, "jadwal": "Senin 14 Des, 09.00-12.00 WIB", "jenisBantuan": ["PANGAN", "AIR_BERSIH", "MASKER"], "dikonfirmasiPada": "2026-12-12T15:10:00+07:00" } ],
  "atribusi": { "...": "..." } }
```

**POST /api/warga/:kodeDusun/baca** header `X-Token-Perangkat: <uuid acak dari localStorage>`; body `{ "kejadianId": "kj_01", "jenis": "BACA" | "DI_TITIK_KUMPUL" }` → idempoten per (perangkat, kejadian, jenis).

**POST /api/uji/sms** `{ "dusun": ["DSN01"] }` → `{ "terkirim": 1 }`; status lulus muncul di dasbor desa.

**POST /api/ruas** `{ "ruasId": "osm_123456", "status": "TUTUP" | "BUKA", "sumber": "BPBD Kab. Contoh", "waktu": "2026-12-12T14:00:00+07:00", "catatan": "opsional, maks 200" }`; **GET /api/ruas** → GeoJSON LineString dengan properti `status`, `sumber`, `waktu`, `pengisi`, `simulasi: true`.

**GET /api/opsi-titik?skenario=S1**
```json
{ "skenario": "S1", "label": "SIMULASI", "totalPaket": 600,
  "opsi": [ { "id": "A", "titik": [ { "id": "T1", "lat": -8.2, "lng": 112.9, "paket": 300 } ],
              "wargaTerlayani": 1820, "wargaBelumTerlayani": 410,
              "kekuranganPerPermukiman": [ { "permukiman": "P07", "kurangPaket": 35 } ] } ],
  "atribusiOsm": "© OpenStreetMap contributors (ODbL)" }
```

**POST /api/dropping**
```json
{ "lat": -8.17, "lng": 112.94, "sumberLokasi": "GPS",
  "dusunTujuan": "DSN01",
  "isi": [ { "kategori": "PANGAN", "jumlahPaket": 80 },
           { "kategori": "AIR_BERSIH", "jumlahPaket": 40 },
           { "kategori": "LAINNYA", "jumlahPaket": 10, "keterangan": "senter" } ] }
```
→ `{ "id": "dr_01", "totalPaket": 130 }`. `sumberLokasi`: `"GPS" | "PETA"`. `kategori` salah satu dari: `PANGAN, AIR_BERSIH, OBAT_KESEHATAN, SELIMUT_PAKAIAN, TERPAL_TENDA, MASKER, KEBERSIHAN, LAINNYA`. Satu kategori tidak boleh muncul dua kali; `keterangan` wajib untuk LAINNYA. (Bentuk lama dengan `jumlahPaket` tunggal boleh diterima sebagai `PANGAN`? **Tidak**: tolak supaya data konsisten.)
**POST /api/dropping/:id/konfirmasi** `{ "tiba": true, "jadwalAmbil": "Senin 14 Des, 09.00-12.00 WIB" }` → `{ "ok": true, "teksBagikanWa": "..." }`. Untuk R4 dipanggil lewat token kepala dusun (`/api/kades/:token/dropping/:id/konfirmasi`, alias boleh dibuat Acan).

## B6. Skema data (sketsa Prisma, pemilik Acan)

```prisma
enum Peran { R1 R2 R3 R4 R5 R6 R7 R8 }
enum StatusKejadian { ACTUAL EXERCISE SIMULASI }
enum JenisTanda { DITERIMA DIUMUMKAN }
enum Jalur { SMS WEB PUSH }
enum KategoriBantuan { PANGAN AIR_BERSIH OBAT_KESEHATAN SELIMUT_PAKAIAN TERPAL_TENDA MASKER KEBERSIHAN LAINNYA }

model CacheApi    { id String @id @default(cuid()) endpoint String @unique jawaban Json diambilPada DateTime segarSampai DateTime }
model TokenMagma  { id Int @id @default(1) tokenEnc String iv String tag String dibuatPada DateTime gagalBeruntun Int @default(0) }
model KuotaHarian { tanggal String @id jumlah Int perMenit Json }
model Kejadian    { id String @id @default(cuid()) kode String @unique sumber String teksResmi String sha256 String status StatusKejadian tanggalAsliData String? dibuatPada DateTime @default(now()) kunciAntiGanda String @unique }
model Dusun       { kode String @id nama String lat Float lng Float jumlahRumah Int labelKrb String? diAreaCap Boolean @default(false) urutanKirim Int desaId String }
model Kontak      { id String @id @default(cuid()) dusunKode String peran Peran nama String nomor String urutan Int lulusUji Boolean @default(false) }
model Akun        { id String @id @default(cuid()) email String @unique peran Peran nama String hashSandi String desaId String? }
model Undangan    { tokenHash String @id kontakId String dusunKode String kedaluwarsa DateTime }
model TandaTerima { id String @id @default(cuid()) kejadianId String dusunKode String kontakId String jenis JenisTanda jalur Jalur waktu DateTime @default(now()) @@unique([kejadianId, dusunKode, jenis]) }
model Eskalasi    { id String @id @default(cuid()) kejadianId String dusunKode String tahap Int waktu DateTime @default(now()) petugasDikirim Boolean @default(false) }
model BacaWarga   { id String @id @default(cuid()) kejadianId String dusunKode String tokenPerangkat String jenis String waktu DateTime @default(now()) @@unique([kejadianId, tokenPerangkat, jenis]) }
model IsianManual { id String @id @default(cuid()) kejadianId String dusunKode String jumlahRumah Int waktu DateTime @default(now()) }
model RuasJalan   { id String @id status String sumber String waktu DateTime pengisiId String geom Json }
model Dropping    { id String @id @default(cuid()) lat Float lng Float sumberLokasi String jumlahPaket Int dusunKode String pengisiId String waktu DateTime @default(now()) tiba Boolean @default(false) jadwalAmbil String? dikonfirmasiPada DateTime? }
model IsiDropping { id String @id @default(cuid()) droppingId String kategori KategoriBantuan jumlahPaket Int keterangan String? @@unique([droppingId, kategori]) }
// Dropping.jumlahPaket = total semua kategori (disimpan untuk tampilan cepat). Kategori hanya label, bukan inventaris.
model LogAudit    { id String @id @default(cuid()) siapa String tindakan String objek String waktu DateTime @default(now()) }
```
Nomor HP di log selalu disamarkan (`+62812****1234`). Token undangan hanya disimpan sebagai `sha256(token)` dan dibandingkan constant-time (pola dari Panenin, Bagian F3); token mentah hanya muncul sekali di tautan undangan.

## B7. SMS gateway: cara pasang yang patuh aturan

Fakta dari README resmi (dicek 12 Des 2026):
- **SMS Gateway for Android** (`capcom6/android-sms-gateway`, Apache-2.0) punya tiga mode: **Local Server** (API jalan di HP, port 8080, basic auth), **Cloud** (server `api.sms-gate.app` milik pengembang), dan **Private Server** (server `android-sms-gateway/server`, Apache-2.0, kita host sendiri).
- README server menulis bahwa server meneruskan perintah ke HP **lewat Firebase Cloud Messaging**, dan mode privat me-*relay* push lewat server upstream. Artinya mode Cloud dan Private tetap menyentuh layanan proprietary (Firebase) dan pihak ketiga.
- Kirim SMS (mode lokal): `POST http://<ip-hp>:8080/message` dengan basic auth dan body `{"textMessage":{"text":"..."},"phoneNumbers":["+62..."]}`. Swagger lengkap ada di HP: `http://<ip-hp>:8080/docs`.
- Webhook: `POST http://<ip-hp>:8080/webhooks` body `{"id":"caldera-in","url":"https://<domain>/api/sms/webhook?k=<rahasia>","event":"sms:received"}`. Webhook dikirim **langsung dari HP** (HP butuh internet keluar) dan URL harus HTTPS bersertifikat valid. Event lain yang berguna: `sms:sent`, `sms:delivered`, `sms:failed`, `system:ping`.
- Contoh payload `sms:received`: `{"id":"evt_..","webhookId":"caldera-in","event":"sms:received","deviceId":"..","payload":{"messageId":"..","sender":"+62..","recipient":"+62..","simNumber":1,"message":"YA KQ7M","receivedAt":"2026-12-12T10:02:10.000+07:00"}}`.

**Keputusan yang disarankan (Alifian memutuskan di T-08, lapor di grup):**
1. **Utama: mode Local Server + terowongan WireGuard** antara HP dan VPS (aplikasi WireGuard Android, Apache-2.0, open source). Server CALDERA memanggil `http://10.8.0.2:8080/message` lewat terowongan; webhook dari HP ke domain HTTPS. Tidak ada Firebase, tidak ada pihak ketiga.
2. **Cadangan demo:** HP dan laptop server di Wi-Fi yang sama (tanpa terowongan) untuk rekaman video, dengan server demo yang juga bisa diakses lewat HTTPS.
3. **Cadangan terakhir:** mode Cloud/Private hanya kalau dua cara di atas gagal sebelum Gerbang B, ditulis jujur di README sebagai "memakai Firebase/pihak ketiga untuk membangunkan HP", dan ditanyakan ke panitia (A15.3 no. 6).
4. **Rahasia bersama:** `?k=<SMS_WEBHOOK_SECRET>` dibandingkan dengan `crypto.timingSafeEqual`; salah → jawab 200 tanpa proses + catat. Basic auth HP hanya di `.env`.

Parsing balasan: tidak peka huruf besar, toleran spasi dan tanda baca; terima `YA KQ7M`, `ya kq7m`, `YA`, `SUDAH KQ7M`. Kalau kode tidak ada dan nomor hanya punya satu kejadian aktif, pakai kejadian itu. Nomor harus cocok dengan Kontak terdaftar (normalisasi ke +62).

Tambahkan ke `.env.example`: `SMS_GATEWAY_URL=http://10.8.0.2:8080` (contoh alamat terowongan), dan simpan konfigurasi WireGuard **di luar repo**.

## B8. Aturan keras untuk semua agen dan manusia

**Agen BOLEH:**
- Menulis kode, tes, migrasi, data **sintetis**, dokumentasi di repo privat tim.
- Membuat data contoh JSON fiktif sesuai B5.
- Menjalankan `npm`, `npx prisma`, linter, tes, `npm audit`, `gitleaks` di mesin lokal.
- Mengusulkan perubahan kontrak di PR, dengan catatan "UBAH KONTRAK" di judul.

**Agen TIDAK BOLEH:**
1. Membaca, mencetak, menyalin, atau mengirim isi `.env`, token MAGMA, App ID, Secret Key, kunci VAPID, sandi gateway. Jangan tempel nilai-nilai itu ke prompt.
2. **(Revisi 12 Des, PRD Bagian U)** Menempelkan **App ID, Secret Key, token akses, atau isi `.env`** ke prompt, repo, chat, atau dokumen. **Boleh:** dokumentasi API MAGMA yang dipublikasikan panitia (tautan Postman publik), nama endpoint, parameter, dan bentuk respons yang tertulis di sana. **Hindari:** menempelkan respons data asli hasil panggilan API atau materi yang panitia tandai rahasia; pakai contoh fiktif.
3. Memanggil API MAGMA dari kode klien/peramban, atau memanggilnya di tes otomatis. Tes memakai mock.
4. Mengubah, meringkas, menerjemahkan, atau "merapikan" teks resmi PVMBG; membuat logika yang memetakan status gunung ke warna, skor, radius, zona, "aman", atau "bahaya".
5. Memakai warna hijau/kuning/oranye/merah untuk status tanda terima; memakai logo PVMBG/Badan Geologi/ESDM.
6. Menambah dependensi proprietary atau berlisensi tidak jelas (Firebase, Google Maps, Mapbox GL v2+, Fonnte, `react-leaflet`, SDK WhatsApp). Setiap dependensi baru: cek lisensi, tambahkan ke `docs/KOMPONEN.md`.
7. Menyimpan nomor HP warga, nama warga, GPS warga, atau NIK.
8. Membuat endpoint admin/unggah tanpa cek sesi dan peran di server.
9. Menurunkan interval polling di bawah jadwal A9.1 atau menambah login MAGMA di luar alur SAAT-01.
10. Menulis "AI-powered" atau klaim sejenis.
11. Commit langsung ke `main`, force-push, atau menulis ulang riwayat orang lain.
12. Mengerjakan fitur Sebaiknya/Bisa sebelum Wajib di bloknya selesai.

**Kalau ragu:** berhenti dan tulis pertanyaan di PR/grup. Jangan menebak aturan lomba.

## B9. Konvensi kode dan kerja

- Bahasa: UI bahasa Indonesia EYD sederhana untuk orang awam; nama variabel boleh Indonesia atau Inggris tapi **konsisten dengan kontrak B5**.
- TypeScript `strict`. ESLint + Prettier default Next.js.
- Semua route handler: `cekPeran()` → validasi Zod → logika → `catatAudit()` untuk perubahan → jawaban. Endpoint publik: batas laju per IP.
- Modul `src/lib/magma/**` diberi `import "server-only"`.
- Semua waktu disimpan UTC, ditampilkan WIB dengan zona ("10.01 WIB").
- Komponen `<Atribusi />` wajib di setiap layar yang memuat data MAGMA. **(Revisi 12 Des, keputusan Salf)** Tidak ada pita SIMULASI; saat `simulasi=true`, atribusi diawali "Replay data historis {tanggalAsliData}".
- Huruf minimal 16 px di HP, tombol utama tinggi ≥ 56 px, ikon + teks (bukan warna saja).
- Git: cabang `nama/T-xx-singkat` (mis. `salwa/T-12-naskah-toa`), PR kecil per tugas, judul `T-xx: ...`, minimal satu orang lain mengecek kriteria penerimaan sebelum merge. Pesan commit menyebut ID tugas.
- Setiap PR mengisi: tugas, kriteria penerimaan yang diuji (centang), tangkapan layar (untuk UI), dependensi baru + lisensi, asisten AI yang dipakai (untuk `docs/AI.md`).

## B10. Definisi selesai (berlaku untuk semua tugas)

1. Kriteria penerimaan fitur (A7) lulus saat diuji **orang lain**.
2. Tidak ada rahasia di diff (`gitleaks protect --staged` bersih).
3. Atribusi + label SIMULASI tampil di layar/pesan yang relevan.
4. Validasi masukan + cek peran ada (untuk route).
5. Dependensi baru tercatat di `docs/KOMPONEN.md`; penggunaan AI tercatat di `docs/AI.md`.
6. Dilaporkan di grup: selesai apa, macet di mana.

## B11. Template prompt untuk coding agent

Pakai template ini, lalu tempel prompt per tugas dari Bagian C, D, atau E.

```text
Kamu bekerja di repo CALDERA (Next.js + TypeScript, Prisma, Leaflet). Baca AGENTS.md dulu dan patuhi B8 (aturan keras) dan B9 (konvensi).
Tugas: <ID dan judul tugas>
Fitur dan kriteria penerimaan: <salin baris A7 yang relevan>
Kontrak API yang dipakai: <salin bagian B5 yang relevan>
Batas: jangan sentuh berkas di luar <daftar folder>. Jangan menambah dependensi tanpa menyebut lisensinya. Jangan memanggil API MAGMA; pakai mock di src/mocks/.
Hasil yang diminta: kode + tes singkat + langkah uji manual untuk orang lain + daftar berkas yang diubah.
Kalau ada yang ambigu, tanyakan dulu, jangan menebak.
```
