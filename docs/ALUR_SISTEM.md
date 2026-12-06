# Dokumentasi Alur Program dan Kode Fungsi (GeoKaKao MVC)

Dokumen ini disusun dengan bahasa sederhana untuk membantu mahasiswa menjelaskan cara kerja sistem saat presentasi di depan dosen.

---

## 1. Alur Koneksi Database
- **Lokasi File:** `config/Database.php`
- **Nama Fungsi:** `Database::getConnection(): PDO`
- **Penjelasan:** Menggunakan pola *Singleton* agar koneksi PDO ke MySQL (`geokakao_db`) hanya dibuat satu kali per request. Kredensial dibaca dari `config/database.local.php` (lokal) atau *environment variables* (hosting), sehingga tidak pernah terekspos ke frontend.
```php
public static function getConnection(): PDO {
    if (self::$instance !== null) return self::$instance;
    $dsn = "mysql:host={$host};port={$port};dbname={$name};charset=utf8mb4";
    self::$instance = new PDO($dsn, $user, $pass, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
    return self::$instance;
}
```
- **Output:** Objek `PDO` aktif atau melempar `PDOException` yang ditangkap oleh `routes/api.php` menjadi JSON error HTTP 500.

## 2. Alur Komunikasi Model, View, dan Controller (MVC)
1. **View (`app/views/dashboard.php` + `public/js/app.js`):** Pengguna membuka `public/index.php` yang memanggil `DashboardController::index()`.
2. **Request API:** JavaScript memanggil `apiFetch('statistik&tahun=2023')` ke `public/api.php` → diteruskan ke `routes/api.php`.
3. **Controller (`app/controllers/KakaoController.php`):** Menerima parameter `tahun`, memvalidasi tipe integer, lalu memanggil Model.
4. **Model (`app/models/Kakao.php`):** Menjalankan *prepared statement* SQL `JOIN kabupaten` dan `statistik_kakao`, lalu mengembalikan array PHP ke Controller untuk di-encode menjadi JSON.

## 3. Alur Penambahan Periode Baru (Data Dinamis)
- **Lokasi File:** `public/js/app.js` (`submitStatistik`) → `app/controllers/KakaoController.php` (`saveStatistik`) → `app/models/Kakao.php` (`upsertStatistik`).
- **Parameter Input:** `tahun`, `id_kabupaten`, `produksi_ton`, `luas_areal_ha`, `produktivitas_kg_ha`, `sumber_data`, `status_data` (`AKTUAL`/`SIMULASI`).
- **Pengolahan:** Controller memvalidasi bahwa nilai tidak negatif dan field wajib terisi. Model menjalankan `INSERT ... ON DUPLICATE KEY UPDATE` pada tabel `statistik_kakao` (dilindungi `UNIQUE KEY uq_kab_tahun`).
- **Output:** Frontend menerima konfirmasi sukses, memanggil ulang `apiFetch('tahun')` dan `loadYearData(tahun)`, memperbarui tombol slider tahun, warna poligon peta, popup, statistik dashboard, dan tabel MCDA secara otomatis tanpa refresh halaman.

## 4. Alur Perhitungan MCDA Dinamis
- **Lokasi File:** `app/models/Kakao.php`
- **Nama Fungsi:** `calculateMcda(int $tahun): array`
- **Proses:** Mengambil seluruh data kabupaten pada `$tahun` terpilih, menghitung nilai minimum dan maksimum tiap indikator, melakukan normalisasi Min-Max `0–100`, lalu menghitung skor berbobot `0.40*Norm(Produksi) + 0.35*Norm(Luas) + 0.25*Norm(Produktivitas)`. Mengklasifikasikan hasil menjadi `Tinggi` (≥35), `Sedang` (20–<35), atau `Rendah` (<20) beserta peringkat dan rekomendasi DSS.

## 5. Alur Pengelolaan Fasilitas (Digitasi Mandiri)
- **Lokasi File:** `public/js/app.js` (`submitFasilitas`, `deleteFasilitas`) → `app/controllers/FasilitasController.php` → `app/models/Fasilitas.php`.
- **Input Koordinat:** Pengguna dapat mengklik langsung pada peta Leaflet; event `map.on('click')` otomatis mengisi input `fasLon` dan `fasLat`.
- **Output:** Data disimpan ke tabel `fasilitas_kakao`, lalu `loadFasilitas()` menggambar ulang marker pada peta P2.
