# DESIGN.md: PhotoCollect

## Design Read
Membaca ini sebagai web arsip fotografi pribadi bergaya museum kuratorial untuk pemilik dan pengunjung pameran, dengan bahasa visual Galeri Arsip Kontemporer (Editorial Museum Wall), dial **ENERGY 2 / RHYTHM 3 / MOTION 2**.

Dial: ENERGY 2 / RHYTHM 3 / MOTION 2

## Identitas & Prinsip Visual
- **Nama produk**: PhotoCollect (wordmark tipografi Cormorant Garamond disertai garis bingkai minimalis).
- **Motif identitas**: Bingkai passe-partout yang menjaga rasio aspek asli foto, dipadukan dengan plakat katalog bernomor (`PC-01-01`), garis pemisah tipis (`1px`), dan catatan kuratorial.
- **Satu aksen terarah**: Terakota Katalog (`#9E3E22` di mode Siang, `#DF6D4A` di mode Malam), hanya dipakai pada aksi utama, penanda ruang aktif, dan ring fokus.
- **Ruang kosong sebagai struktur**: Jarak antar bingkai dan antar bagian dirancang lega agar setiap foto berdiri sebagai karya pameran, bukan daftar berkas padat.

## Palet Warna (Terverifikasi WCAG AA via contrast-check.py)

### Mode Galeri Siang (Light Default)
- `--bg-wall`: `#F5F2EB` (dinding batu kapur hangat, tidak menyilaukan warna foto)
- `--bg-surface`: `#FDFBF7` (kertas arsip dan passe-partout)
- `--bg-muted`: `#EAE5DA` (permukaan kontrol sekunder)
- `--text-primary`: `#1A1816` (rasio 15.84:1 di atas `#F5F2EB`)
- `--text-secondary`: `#57524B` (rasio 6.92:1 di atas `#F5F2EB`, 7.49:1 di atas `#FDFBF7`)
- `--accent`: `#9E3E22` (rasio 5.93:1 di atas `#F5F2EB`)
- `--text-on-accent`: `#FDFBF7` (rasio 6.42:1 di atas `#9E3E22`)
- `--border-subtle`: `#D5CEC2` (garis bingkai dekoratif)
- `--border-strong`: `#766F66` (rasio 4.43:1 di atas `#F5F2EB`, lulus batas non-text 3:1)
- `--danger`: `#B42318` (rasio 5.88:1 di atas `#F5F2EB`)

### Mode Galeri Malam (Dark)
- `--bg-wall`: `#121110` (dinding pameran arang matte agar sorotan foto menonjol)
- `--bg-surface`: `#1C1A17` (permukaan kartu dan panel plakat)
- `--bg-muted`: `#272420` (permukaan kontrol sekunder)
- `--text-primary`: `#F3EFE6` (rasio 16.44:1 di atas `#121110`)
- `--text-secondary`: `#B3ABA0` (rasio 8.31:1 di atas `#121110`, 7.65:1 di atas `#1C1A17`)
- `--accent`: `#DF6D4A` (rasio 5.77:1 di atas `#121110`, 5.31:1 di atas `#1C1A17`)
- `--text-on-accent`: `#121110` (rasio 5.77:1 di atas `#DF6D4A`)
- `--border-subtle`: `#332F2A`
- `--border-strong`: `#857D73` (rasio 4.65:1 di atas `#121110`)
- `--danger`: `#F97066` (rasio 6.77:1 di atas `#121110`)

## Tipografi & Alasan Satu Baris (R-06, R-31)
- **Display (`Cormorant Garamond`)**: Memberi karakter buku katalog pameran seni pada judul ruang dan kepala lobi.
- **Body & UI (`Plus Jakarta Sans`)**: Keterbacaan tinggi untuk antarmuka Bahasa Indonesia, plakat cerita, dan formulir kurator, menghindari font bawaan AI.
- **Katalog & EXIF (`IBM Plex Mono`)**: Khusus untuk nomor katalog (`01`, `PC-01-01`) dan telemetri kamera EXIF (`35mm · f/2.0 · 1/500s · ISO 100`) agar angka sejajar tabular.

## Alasan Satu Baris Keputusan Lainnya (R-31)
- **Radius sudut (`2px` bingkai, `4px` tombol/input)**: Sudut tegas meniru potongan kertas passe-partout galeri, bukan tampilan kapsul seragam (R-11).
- **Bayangan minimal**: Hanya Lightbox dan panel laci mobile yang menggunakan bayangan untuk menandai elevasi melayang di atas dinding (R-12).
- **Ikon SVG geometris khusus**: Ujung tajam `strokeLinecap="square"` agar menyatu dengan garis bingkai pameran, tanpa emoji dekoratif (R-04).
- **Tiga gaya dinding ruang pameran**: Editorial (asimetris), Lorong Galeri (horizontal di desktop, vertikal di ponsel), dan Lembar Arsip (rasio aspek asli) agar ritme antar ruang benar-benar bervariasi sesuai RHYTHM 3 (R-05).
- **Transisi 220ms**: Mengarahkan perhatian saat membuka lightbox atau masuk ruang, nonaktif otomatis di `prefers-reduced-motion: reduce` (R-19).
