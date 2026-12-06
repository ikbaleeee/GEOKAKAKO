# Dokumentasi Pengujian Sistem (GeoKaKao MVC)

**Lingkungan Pengujian:**
- **PHP:** PHP 8.3.26 (`C:\laragon\bin\php\php-8.3.26-nts-Win32-vs16-x64\php.exe`)
- **Database:** MySQL 8.0.30 (`geokakao_db`)
- **Server:** PHP Built-in Server (`127.0.0.1:8099 -t public`)

---

## 1. Hasil Pengujian Otomatis Backend & API (Terverifikasi Langsung)

| No | Skenario Pengujian | Endpoint / Metode | Hasil Aktual | Status |
| :--- | :--- | :--- | :--- | :--- |
| 1 | Halaman utama WebGIS | `GET /index.php` | HTTP 200 (17.952 bytes HTML) | **LULUS** |
| 2 | Koneksi database MySQL | `GET /api.php?endpoint=health` | HTTP 200, `db_connected: true` | **LULUS** |
| 3 | Daftar 15 kabupaten/kota | `GET /api.php?endpoint=kabupaten` | HTTP 200, 15 baris | **LULUS** |
| 4 | Daftar periode 2019–2023 | `GET /api.php?endpoint=tahun` | HTTP 200, 5 periode | **LULUS** |
| 5 | Statistik kakao 2023 | `GET /api.php?endpoint=statistik&tahun=2023` | HTTP 200, 15 baris | **LULUS** |
| 6 | Perhitungan MCDA 2023 | `GET /api.php?endpoint=mcda&tahun=2023` | HTTP 200, 15 baris berperingkat | **LULUS** |
| 7 | Data 28 fasilitas digitasi | `GET /api.php?endpoint=fasilitas` | HTTP 200, 28 baris | **LULUS** |
| 8 | Data harga produsen | `GET /api.php?endpoint=harga` | HTTP 200, 5 baris (2019–2023) | **LULUS** |
| 9 | Data grafik tren | `GET /api.php?endpoint=tren` | HTTP 200, 5 baris agregat | **LULUS** |
| 10 | Penolakan input negatif | `POST /api.php?endpoint=statistik` (`produksi_ton: -5`) | HTTP 400 (pesan error validasi) | **LULUS** |
| 11 | Tambah & hapus periode 2024 | `POST` + `DELETE /api.php?endpoint=statistik` | HTTP 200 tersimpan & terhapus | **LULUS** |
| 12 | Tambah & hapus fasilitas | `POST` + `DELETE /api.php?endpoint=fasilitas` | HTTP 201 (`id=29`) & HTTP 200 terhapus | **LULUS** |

---

## 2. Langkah Pengujian Antarmuka Browser (Lokal)
Untuk memverifikasi rendering visual Leaflet.js dan interaksi UI di browser:
1. Jalankan server lokal dari folder `GeoKakao`:
   ```bash
   php -S 127.0.0.1:8080 -t public
   ```
2. Buka `http://127.0.0.1:8080` di Google Chrome / Microsoft Edge.
3. Pastikan badge kanan atas berstatus **`MySQL Terhubung`** (hijau).
4. Klik navigasi **P1–P6** di sidebar dan pastikan warna/simbol peta sesuai dengan layout QGIS.
5. Klik tombol tahun **2019–2023**, lalu uji **`Kelola Data Periode`** untuk menambahkan data **2024 (SIMULASI)** dan muat ulang browser untuk memastikan data tetap tersimpan di MySQL.
