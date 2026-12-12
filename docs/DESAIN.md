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

## Huruf

Plus Jakarta Sans (judul 800 dengan jarak huruf -0,02em; isi 400–700). JetBrains Mono untuk jam, kode, angka.

## Bentuk

Kartu radius 16 px, panel besar 26 px, tombol pil. Tinggi tombol 52 px, target sentuh minimal 40 px.

## Ciri merek

- **12 titik** = 12 dusun. Dipakai di kepala halaman.
- **Cincin kabar**: lingkaran menyebar, hanya di halaman perkenalan.

## Komponen

`Dasbor` (sidebar kaca yang bisa diciutkan; di HP jadi satu baris), `Sapa` (Kenti + balon kata), `Kenti`,
`Ikon`, `TombolBesar`, `KotakTeksResmi`, `PenandaStatusTandaTerima`, `LayarPeringatan`.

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
