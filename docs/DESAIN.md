# Desain system CALDERA: "Tanda Sampai"

Contoh hidup: `/desain`. Token: `src/app/globals.css`. Menggantikan "Kertas Kawung" (motif batik dibuang).

## Prinsip

1. **Satu layar, satu tindakan.** Tombol utama hanya satu dan selalu terjangkau (menempel di bawah pada HP).
2. **Terbaca dulu, cantik kemudian.** Isi 15–16 px, judul tebal, kalimat pendek.
3. **Warna punya arti.** Hangat = merek. Dingin = status tanda terima saja.
4. **Ditemani, bukan ditakut-takuti.** Kenti menyapa dan memberi petunjuk, tidak pernah menggambarkan bahaya.

## Warna

| Token | Nilai | Guna |
|---|---|---|
| `--kopi` | `#3d2b1f` | Merek, tombol utama, sidebar |
| `--tanah` | `#8a6649` | Label, aksen |
| `--pasir` | `#eaddc8` | Latar lembut |
| `--kertas` / `--permukaan` | `#f8f3ea` / `#fffdf9` | Halaman / kartu |
| `--arang` / `--arang-2` | `#241c17` / `#5f5047` | Teks / teks bantu |

Status tanda terima: belum `#9ca3af` ○, diterima `#60a5fa` ✓, diumumkan `#1e3a8a` ✓✓, diam `#7c3aed` !.
Selalu warna + ikon + label. **Dilarang** hijau, kuning, oranye, merah, dan logo PVMBG/Badan Geologi/ESDM.

## Gradasi

Semua bidang berwarna memakai gradasi, tidak ada warna datar untuk tombol, kartu, chip, atau status:
`--g-kopi`, `--g-tanah`, `--g-pasir`, `--g-permukaan`, `--g-halaman`, dan `--g-belum/terima/umum/diam`.
Warna padat hanya untuk teks, garis tepi, dan bayangan. Status memakai gradasi dari rona yang sama.

## Mengapa coklat

Hijau, kuning, oranye, dan merah sudah dipakai untuk tingkat aktivitas gunung (Normal, Waspada, Siaga, Awas).
Aplikasi berwarna hijau bisa terbaca sebagai "aman". Status tanda terima memakai abu, coklat muda, coklat tua, dan plum (ungu kemerahan), selalu dengan ikon dan label. Antarmuka tidak memakai biru.
Coklat (tanah, desa, gunung) tidak bersaing dengan keduanya.

## Logo

`public/logo.svg`: gunung dengan centang tanda terima. Ikon aplikasi (`icon-192/512.png`) versi latar penuh.

## Huruf

Plus Jakarta Sans (judul 700, jarak huruf rapat hanya untuk judul besar; isi 16 px, 400–600). JetBrains Mono untuk jam, kode, angka (`tabular-nums`).
Label kecil memakai huruf kalimat, bukan HURUF BESAR berjarak lebar (revisi 13 Des).

## Bentuk

Kartu radius 16 px, panel besar 26 px, tombol pil. Huruf isi minimal 16 px, tombol utama 56 px (AGENTS.md B9), target sentuh minimal 40 px.

## Ciri merek

- **12 titik** = 12 dusun. Dipakai di kepala halaman.
- **Dunia 3D** (halaman perkenalan, Three.js): Semeru, 12 dusun, posko, dan sinyal kabar. Ilustrasi, bukan peta;
  gunung tidak pernah berubah warna, berasap, atau mengeluarkan lava.

## Komponen

`Dasbor` (sidebar kaca yang bisa diciutkan; di HP jadi satu baris), `Sapa` (Kenti + balon kata), `Kenti`,
`Ikon`, `TombolBesar`, `KotakTeksResmi`, `PenandaStatusTandaTerima`, `LayarPeringatan`.

## Komponen gerak (13 Des)

| Komponen | Sumber | Dipakai di |
|---|---|---|
| Status Mark | React Bits | Jejak tanda terima kepala dusun, langkah warga, HP simulasi, tombol demo saat membuka |
| Rubber Segment | React Bits | Status ruas (Tutup/Buka), skenario dan opsi titik bantuan |
| Fuse Button | React Bits | "Tandai petugas dikirim" (4 detik untuk batal), simulasi di halaman perkenalan |
| Call Chip | React Bits | Aksi Peta Diam yang memanggil server (putar, kirim, balas) |
| Bell Toggle | React Bits | Menyalakan notifikasi HP (`SaklarNotifikasi`) |
| Lattice Loader | React Bits | Pil Kenti saat memuat |
| Folder Float | React Bits | Map demo di kaki halaman perkenalan |
| Gooey Nav | React Bits | Navigasi pil halaman perkenalan (`NavPil`) |
| Letter Glitch | React Bits | Latar tipis di ajakan kaki halaman dan halaman masuk (huruf YA/SUDAH dan angka) |
| Sileo | npm `sileo` | Semua hasil tindakan (`src/lib/beritahu.ts`); warna dipetakan ke palet kopi |

Warna bawaan komponen (abu Zinc, hijau, merah, kuning) sudah diganti token CALDERA. Hijau, kuning, oranye, dan merah tetap dilarang.

## Pemuat

- **Tirai pembuka** (`TiraiPembuka`, hanya di `/`, sekali per sesi): 12 lajur kain kopi terangkat satu per satu (12 dusun), Kenti di tengah bisa diketuk.
- **Layar memuat** (`LayarMemuat`): Kenti bergerak mengikuti jari/kursor dan melompat saat diketuk. Tanpa jeda buatan.
- Halaman warga dan kepala dusun **tidak pernah** ditahan tirai: kabar harus secepatnya terbaca.

## Kenti

| Pose | Dipakai saat |
|---|---|
| melambai | menyapa |
| toa | kabar baru |
| tanda-terima | sudah terima |
| senang | tidak ada yang tertunda |
| menunggu | memuat, menunggu jawaban |
| waspada | perlu tindakan (bukan status gunung) |
| bantuan | distribusi bantuan |
| santai / tidur | profil / belum ada kabar |
| maaf | galat |

## Gerak

Singkat dan ada gunanya (status berubah, kabar masuk). Semua mati bila `prefers-reduced-motion`.

## Acuan

Cerita yang berjalan saat digulir (Waskita, SpotOn), maskot di seluruh halaman dan tanya jawab model percakapan (Eco-Patch),
sidebar kaca yang bisa diciutkan (video @amananimates). Hanya idenya; tidak ada kode atau aset yang disalin.
