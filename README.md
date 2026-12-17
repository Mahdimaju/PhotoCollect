# PhotoCollect

Aplikasi web arsip fotografi pribadi berbasis **Next.js (App Router)** yang menghadirkan folder penyimpanan foto layaknya ruang pameran museum.

## Fitur Utama

- **Lobi Museum (`/`)**: Dinding pembuka asimetris, Denah Sayap Pameran bernomor, dan Dinding Karya Pilihan.
- **Tiga Gaya Ruang Pameran (`/ruang/[slug]`)**:
  - **Dinding Editorial**: komposisi asimetris dengan plakat cerita di samping karya utama.
  - **Lorong Galeri**: galeri horizontal sejajar mata di layar desktop, meluruh vertikal bersih di ponsel.
  - **Lembar Arsip**: susunan preservasi rasio aspek asli tanpa pemotongan paksa.
- **Lightbox Apresiasi & EXIF**: Tampilan penuh dengan navigasi papan ketik (`Tab`, `ArrowLeft`, `ArrowRight`, `Escape`), pembacaan EXIF kamera otomatis (`exifr`), dan tombol unduh berkas asli.
- **Katalog Arsip (`/katalog`)**: Pencarian teks lintas ruang, filter ruang, orientasi, dan Karya Pilihan.
- **Ruang Kurator (`/kurator`)**: Unggah banyak foto sekaligus (drag & drop), buat/ubah/urutkan/hapus ruang pameran (Publik atau Privat), sunting plakat, dan pindah ruang.
- **Tema Ganda**: Mode **Galeri Siang** dan **Galeri Malam** terverifikasi WCAG AA.

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

Buka `http://localhost:3000`. Tanpa berkas `.env.local`, PhotoCollect berjalan otomatis dalam **Mode Pratinjau Lokal (IndexedDB)** lengkap dengan 3 ruang pameran placeholder jujur sehingga seluruh fitur langsung bisa diuji.

## Menghubungkan Cloud Supabase (3 Langkah)

1. Buat proyek gratis di [Supabase](https://supabase.com), lalu jalankan seluruh isi berkas `supabase/schema.sql` di **SQL Editor** (membuat tabel `exhibition_wings`, `artworks`, kebijakan RLS, dan bucket Storage `museum-photos`).
2. Buat akun pemilik di **Authentication > Users > Add User** (Email & Password).
3. Salin `.env.example` menjadi `.env.local`, lalu isi `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY`, kemudian mulai ulang `npm run dev`.

## Pengujian & Build

```bash
npm test
npm run lint
npm run build
```
