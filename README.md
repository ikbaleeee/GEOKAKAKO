# GeoKaKao: Sistem Pendukung Keputusan Berbasis WebGIS Sentra Kakao Provinsi Lampung

**Tema Project:** Pertanian & Perkebunan (Komoditas Kakao)  
**Kelompok:** IK-13 (Elisa Tisya Nugraha, Ikbal Feri Amanda, Alyssa Putri Hermawan) — S1 Ilmu Komputer, FMIPA Universitas Lampung  
**Dosen Pengampu:** Ibu Astria Hijriani, S.Kom., M.Kom., Ph.D.

---

## 1. Deskripsi Aplikasi & Latar Belakang Permasalahan
**GeoKaKao** adalah sistem informasi geografis berbasis web (*WebGIS*) menggunakan arsitektur **PHP Native MVC**, **MySQL**, dan **Leaflet.js** sebagai *Decision Support System* (DSS) bagi **Dinas Perkebunan Provinsi Lampung dan Pemerintah Kabupaten/Kota**.

Berdasarkan data terbuka Dinas Perkebunan Provinsi Lampung (2019–2023), total produksi biji kakao kering menurun **22,45%** (dari 58.852 ton pada 2019 menjadi 45.637 ton pada 2023), meskipun harga produsen resmi Kementan RI naik **+28,98%** (dari Rp 19.603/kg menjadi Rp 25.284/kg). Di sisi hilir, dari 28 titik fasilitas pascapanen terverifikasi, 18 titik (64,29%) menumpuk di Pesawaran dan Bandar Lampung.

## 2. Tujuan & Sasaran Pengguna
- **Tujuan:** Memetakan dinamika spasio-temporal produksi, luas areal, produktivitas, dan harga kakao; memetakan sebaran fasilitas pascapanen; serta menentukan peringkat wilayah prioritas pengembangan berbasis MCDA.
- **Sasaran Pengguna:** Dinas Perkebunan Provinsi Lampung, Pemerintah Daerah Kabupaten/Kota, serta peneliti agribisnis.

## 3. Daftar Fitur Utama
- **Navigasi 5 Peta Wajib + 1 Peta Tambahan (P1–P6)** konsisten dengan layout QGIS.
- **Time-Series Slider Dinamis** (2019–2023 + periode baru dinamis dari MySQL).
- **CRUD Data Perkebunan & Harga** (tambah periode baru bebas, edit, hapus, deteksi periode belum lengkap).
- **CRUD Titik Fasilitas Pascapanen** (klik peta untuk koordinat, filter kategori, hapus).
- **Perhitungan MCDA Dinamis** sesuai tahun terpilih (`40% Produksi + 35% Luas + 25% Produktivitas`).
- **Grafik Tren Harga Chart.js** & **Indikator Status Koneksi Database MySQL**.

## 4. Teknologi yang Digunakan
- **Backend:** PHP Native 8.x (Arsitektur MVC + PDO Prepared Statements)
- **Database:** MySQL 8.0 / MariaDB (`geokakao_db`)
- **Frontend & Peta:** HTML5, CSS3, JavaScript (Fetch API), Leaflet.js 1.9.4, Chart.js
- **Desktop GIS:** QGIS 3.44 LTR

## 5. Sumber Dataset
| Jenis | Nama Dataset | Instansi | Periode | Satuan | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Terbuka 1 | Luas Areal Kakao | Disbun Lampung (Satu Data) | 2019–2023 | Ha | AKTUAL |
| Terbuka 2 | Produktivitas Kakao | Disbun Lampung (Satu Data) | 2019–2023 | Kg/Ha | AKTUAL |
| Terbuka 3 | Produksi Kakao | Disbun Lampung (Satu Data) | 2019–2023 | Ton | AKTUAL |
| Dasar | Batas Admin & Jalan | BIG Ina-Geoportal | 2024 | Wilayah | AKTUAL |
| Digitasi | 28 Fasilitas Pascapanen | Citra Satelit, GMaps, Berita | 2026 | Titik | AKTUAL |
| Dinamis | Harga Produsen Kakao | Pusdatin Kementan RI (Hal 51/78) | 2019–2023 | Rp/Kg | AKTUAL (Disagregasi Kab = SIMULASI) |

## 6. Penjelasan Lima Peta Wajib (P1–P5) & P6
- **P1 – Peta Lokasi Studi:** Batas administrasi 15 kabupaten/kota, ibukota, dan jaringan jalan BIG (Nominal, Simbol Tunggal).
- **P2 – Peta Tematik Kualitatif:** Sebaran 28 titik fasilitas pascapanen (Nominal, *Unique Values* Korokromatik).
- **P3 – Peta Tematik Kuantitatif:** Distribusi produksi kakao tahun aktif (Rasio Absolut, Simbol Titik Proporsional Centroid).
- **P4 – Peta Hasil Analisis Spasial:** Peringkat prioritas MCDA 3 kelas (*Tinggi ≥ 35*, *Sedang 20–<35*, *Rendah < 20*).
- **P5 – Peta Dinamis WebGIS:** Perkembangan harga produsen kakao antarperiode (Koroplet Manual 5 Kelas + Slider Waktu).
- **P6 – Peta Tambahan:** Distribusi luas areal perkebunan kakao (Titik Proporsional Centroid).

## 7. Struktur Folder MVC
```text
GeoKakao/
├── app/
│   ├── controllers/ (DashboardController, KakaoController, FasilitasController, HargaController)
│   ├── models/      (Kabupaten, Kakao, Fasilitas, Harga)
│   └── views/       (dashboard.php)
├── config/          (Database.php, database.example.php)
├── public/          (index.php, api.php, css/, js/, geojson/)
├── routes/          (api.php)
├── database/        (geokakao.sql, geokakao_infinityfree.sql, migrate_v1_to_v2.sql)
└── docs/            (ALUR_SISTEM.md, PENGUJIAN.md)
```

## 8. Cara Instalasi & Menjalankan Lokal (Laragon / XAMPP)
1. Salin folder `GeoKakao` ke `C:\laragon\www\GeoKakao` (atau `C:\xampp\htdocs\GeoKakao`).
2. Buka **phpMyAdmin** atau terminal MySQL, lalu impor `database/geokakao.sql` (untuk hosting InfinityFree gunakan `database/geokakao_infinityfree.sql`).
3. Salin `config/database.example.php` menjadi `config/database.local.php` dan sesuaikan kredensial MySQL lokal Anda.
4. Jalankan Apache & MySQL di Laragon/XAMPP, atau jalankan server PHP bawaan dari folder `public/`:
   ```bash
   php -S 127.0.0.1:8080 -t public
   ```
5. Buka browser ke `http://127.0.0.1:8080`.

## 9. Dokumentasi Endpoint API (`public/api.php?endpoint=...`)
- `GET ?endpoint=health` — Cek status koneksi MySQL.
- `GET ?endpoint=kabupaten` — Daftar 15 kabupaten/kota.
- `GET ?endpoint=tahun` — Daftar periode tersedia beserta status kelengkapan & `AKTUAL`/`SIMULASI`.
- `GET ?endpoint=statistik&tahun=2023` — Data produksi, luas, produktivitas per kabupaten.
- `POST ?endpoint=statistik` — Simpan/perbarui data statistik kabupaten (dukungan tunggal & batch).
- `DELETE ?endpoint=statistik&id=1` — Hapus baris statistik.
- `GET ?endpoint=mcda&tahun=2023` — Perhitungan dinamis skor MCDA, peringkat, dan rekomendasi DSS.
- `GET ?endpoint=tren` — Agregat tren tahunan 2019–2023+.
- `GET/POST/PUT/DELETE ?endpoint=fasilitas` — CRUD titik fasilitas pascapanen.
- `GET/POST/DELETE ?endpoint=harga` — CRUD data harga produsen per tahun.

## 10. Keterbatasan Sistem
- Data harga resmi Kementan RI (Tabel 2.35) hanya tersedia pada tingkat rata-rata provinsi; disagregasi harga per kabupaten/kota dan proyeksi tahun 2024+ berlabel **SIMULASI**.
- Data curah hujan raster CHIRPS belum diintegrasikan ke database karena fokus dataset final kelompok pada 3 data terbuka Disbun Lampung, 1 digitasi fasilitas, dan 1 data dinamis harga Kementan.
