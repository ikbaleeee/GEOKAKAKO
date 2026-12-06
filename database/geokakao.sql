CREATE DATABASE IF NOT EXISTS `geokakao_db` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `geokakao_db`;

-- ============================================================================
-- GeoKaKao MVC Database Schema & Seed Data (v2.0)
-- Kompatibel dengan MySQL 5.7+ / 8.0 / MariaDB (Laragon, XAMPP, InfinityFree)
-- ============================================================================

SET FOREIGN_KEY_CHECKS = 0;

-- 1. Tabel Master Kabupaten/Kota (15 Wilayah Provinsi Lampung)
DROP TABLE IF EXISTS `statistik_kakao`;
DROP TABLE IF EXISTS `kabupaten`;
CREATE TABLE `kabupaten` (
  `id_kabupaten` INT AUTO_INCREMENT PRIMARY KEY,
  `kode_kabupaten` VARCHAR(20) NOT NULL UNIQUE,
  `nama_kabupaten` VARCHAR(100) NOT NULL,
  `ibukota` VARCHAR(100) DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `kabupaten` (`id_kabupaten`, `kode_kabupaten`, `nama_kabupaten`, `ibukota`) VALUES
(1, '18.01', 'Lampung Selatan', 'Kalianda'),
(2, '18.02', 'Lampung Tengah', 'Gunung Sugih'),
(3, '18.03', 'Lampung Utara', 'Kotabumi'),
(4, '18.04', 'Lampung Barat', 'Liwa'),
(5, '18.05', 'Tulang Bawang', 'Menggala'),
(6, '18.06', 'Tanggamus', 'Kota Agung'),
(7, '18.07', 'Lampung Timur', 'Sukadana'),
(8, '18.08', 'Way Kanan', 'Blambangan Umpu'),
(9, '18.09', 'Pesawaran', 'Gedong Tataan'),
(10, '18.10', 'Pringsewu', 'Pringsewu'),
(11, '18.11', 'Mesuji', 'Wiralaga Mulya'),
(12, '18.12', 'Tulang Bawang Barat', 'Panaragan'),
(13, '18.13', 'Pesisir Barat', 'Krui'),
(14, '18.71', 'Kota Bandar Lampung', 'Bandar Lampung (Pusat Pemprov)'),
(15, '18.72', 'Kota Metro', 'Metro');

-- 2. Tabel Statistik Perkebunan Kakao (Runtun Waktu 2019-2023 + Dinamis)
CREATE TABLE `statistik_kakao` (
  `id_statistik` INT AUTO_INCREMENT PRIMARY KEY,
  `id_kabupaten` INT NOT NULL,
  `tahun` INT NOT NULL,
  `produksi_ton` DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  `luas_areal_ha` DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  `produktivitas_kg_ha` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  `sumber_data` VARCHAR(255) NOT NULL DEFAULT 'Dinas Perkebunan Prov. Lampung',
  `status_data` ENUM('AKTUAL', 'SIMULASI') NOT NULL DEFAULT 'AKTUAL',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY `uq_kab_tahun` (`id_kabupaten`, `tahun`),
  CONSTRAINT `fk_statistik_kabupaten` FOREIGN KEY (`id_kabupaten`) REFERENCES `kabupaten`(`id_kabupaten`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `statistik_kakao` (`id_kabupaten`, `tahun`, `produksi_ton`, `luas_areal_ha`, `produktivitas_kg_ha`, `sumber_data`, `status_data`) VALUES
(1, 2019, 9706.0, 11400.0, 1012.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(1, 2020, 9571.0, 11400.0, 998.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(1, 2021, 9062.0, 11224.0, 995.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(1, 2022, 8656.0, 11224.0, 951.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(1, 2023, 7542.0, 11224.0, 828.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(2, 2019, 3016.0, 5258.0, 753.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(2, 2020, 3015.0, 5269.0, 753.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(2, 2021, 3037.0, 5269.0, 756.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(2, 2022, 3049.0, 5269.0, 755.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(2, 2023, 3050.0, 5274.0, 755.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(3, 2019, 265.0, 864.0, 409.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(3, 2020, 275.0, 864.0, 420.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(3, 2021, 275.0, 864.0, 420.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(3, 2022, 275.0, 869.0, 419.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(3, 2023, 183.0, 784.0, 279.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(4, 2019, 1875.0, 1608.0, 1894.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(4, 2020, 1878.0, 1608.0, 1897.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(4, 2021, 1094.0, 1689.0, 1200.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(4, 2022, 860.0, 1680.0, 944.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(4, 2023, 901.0, 1680.0, 989.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(5, 2019, 125.0, 206.0, 1000.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(5, 2020, 133.0, 206.0, 1000.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(5, 2021, 139.0, 206.0, 914.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(5, 2022, 135.0, 207.0, 888.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(5, 2023, 135.0, 207.0, 888.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(6, 2019, 6664.0, 13682.0, 540.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(6, 2020, 6711.0, 13677.0, 536.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(6, 2021, 7216.0, 13674.0, 574.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(6, 2022, 7169.0, 13670.0, 632.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(6, 2023, 5540.0, 13670.0, 488.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(7, 2019, 3233.0, 10978.0, 502.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(7, 2020, 3233.0, 11008.0, 502.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(7, 2021, 3235.0, 11019.0, 502.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(7, 2022, 3238.0, 11019.0, 502.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(7, 2023, 3240.0, 10999.0, 500.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(8, 2019, 622.0, 1429.0, 550.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(8, 2020, 548.0, 1235.0, 539.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(8, 2021, 554.0, 1235.0, 535.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(8, 2022, 539.0, 1205.0, 535.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(8, 2023, 539.0, 1208.0, 534.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(9, 2019, 29426.0, 27415.0, 1191.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(9, 2020, 28544.0, 27357.0, 1191.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(9, 2021, 28467.0, 27357.0, 1191.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(9, 2022, 21111.0, 25829.0, 909.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(9, 2023, 21412.0, 25829.0, 965.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(10, 2019, 2631.0, 4589.0, 709.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(10, 2020, 2626.0, 4585.0, 709.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(10, 2021, 2654.0, 4585.0, 753.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(10, 2022, 2481.0, 4585.0, 794.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(10, 2023, 2480.0, 4585.0, 795.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(11, 2019, 104.0, 167.0, 623.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(11, 2020, 47.0, 88.0, 528.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(11, 2021, 38.0, 88.0, 565.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(11, 2022, 2.0, 4.0, 525.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(11, 2023, 2.0, 4.0, 400.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(12, 2019, 5.0, 17.0, 714.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(12, 2020, 6.0, 17.0, 857.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(12, 2021, 7.0, 15.0, 875.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(12, 2022, 7.0, 16.0, 848.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(12, 2023, 6.0, 16.0, 672.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(13, 2019, 635.0, 1148.0, 831.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(13, 2020, 690.0, 1129.0, 954.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(13, 2021, 607.0, 1093.0, 870.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(13, 2022, 478.0, 802.0, 885.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(13, 2023, 468.0, 823.0, 877.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(14, 2019, 515.0, 529.0, 1000.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(14, 2020, 207.0, 207.0, 1000.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(14, 2021, 177.0, 207.0, 1000.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(14, 2022, 168.0, 177.0, 1070.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(14, 2023, 125.0, 157.0, 806.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(15, 2019, 30.0, 66.0, 600.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(15, 2020, 24.0, 60.0, 508.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(15, 2021, 23.0, 59.0, 479.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(15, 2022, 30.0, 59.0, 625.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL'),
(15, 2023, 14.0, 56.0, 307.0, 'Dinas Perkebunan Prov. Lampung (Satu Data Lampung)', 'AKTUAL');

-- 3. Tabel Fasilitas Pascapanen & Pengolahan Kakao (28 Titik Digitasi Mandiri)
DROP TABLE IF EXISTS `fasilitas_kakao`;
CREATE TABLE `fasilitas_kakao` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `nama_fasilitas` VARCHAR(200) NOT NULL,
  `jenis_fasilitas` VARCHAR(150) DEFAULT NULL,
  `kategori` VARCHAR(120) NOT NULL,
  `kabupaten_kota` VARCHAR(100) NOT NULL,
  `kecamatan` VARCHAR(100) DEFAULT NULL,
  `alamat_lokasi` TEXT DEFAULT NULL,
  `status_operasional` VARCHAR(100) DEFAULT 'Beroperasi / Terverifikasi',
  `sumber_verifikasi` VARCHAR(200) DEFAULT 'Digitasi Mandiri WebGIS',
  `keterangan_fungsi` TEXT DEFAULT NULL,
  `lon` DECIMAL(10, 6) NOT NULL,
  `lat` DECIMAL(10, 6) NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `fasilitas_kakao` (`id`, `nama_fasilitas`, `jenis_fasilitas`, `kategori`, `kabupaten_kota`, `kecamatan`, `alamat_lokasi`, `status_operasional`, `sumber_verifikasi`, `keterangan_fungsi`, `lon`, `lat`) VALUES
(1, 'PT Aneka Coklat Kakoa (Krakakoa)', 'Pabrik Pengolahan Cokelat Artisanal & Ekspor', 'Industri Pengolahan Hilir', 'Kota Bandar Lampung', 'Bumi Waras', 'Jl. Ikan Mas No. 46-48, Kangkung, Teluk Betung', 'Beroperasi / Terverifikasi', 'Krakakoa Official, Kemenperin & Direktori IKM', 'Produsen cokelat organik/bean-to-bar premium pemenang penghargaan internasional, bermitra langsung dengan petani kakao Lampung.', 105.2635, -5.4468),
(2, 'PT Hasil Alam Indo', 'Fasilitas Pengolahan & Pengeringan Biji Kakao', 'Pengolahan & Ekspor', 'Kota Bandar Lampung', 'Panjang', 'Jl. Ki. Agus Anang No. 23, Ketapang', 'Beroperasi / Terverifikasi', 'Hasil Alam Indo Official, Kemendag & Bea Cukai', 'Fasilitas pengolahan biji kakao modern (sifting, oven drying, metal removing) standar ekspor mancanegara.', 105.3125, -5.4674),
(3, 'PT Papandayan Cocoa Industries (Barry Callebaut)', 'Pabrik & Sourcing Center Biji Kakao Global', 'Industri Pengolahan Hilir', 'Kota Bandar Lampung', 'Sukabumi', 'Jl. Ir. Sutami Km. 9 No. 8, Campang Jaya', 'Beroperasi / Terverifikasi', 'Barry Callebaut Group & Disperindag Lampung', 'Offtaker dan pengolah kakao multinasional, memproses bahan baku industri cokelat (cocoa liquor, butter, powder) serta pembinaan petani kakao berkelanjutan.', 105.3218, -5.4052),
(4, 'Petani Kakao Lampung & Kebun Benih Way Berulu', 'Pusat Pembibitan Unggul & Percontohan Kakao', 'Riset, Benih & Edukasi', 'Pesawaran', 'Gedong Tataan', 'Desa Kebun Kelapa / Way Berulu', 'Beroperasi / Terverifikasi', 'Kemenko Pangan, Pemprov Lampung & PTPN I Reg 7', 'Pusat percontohan kebun benih kakao multiklonal nasional dan lokasi peringatan Hari Kakao Indonesia (HKI) ke-14.', 105.152, -5.3785),
(5, 'PT Primaco Intra Nurmala (Conap Chocolate)', 'Pabrik Pengolahan Makanan & Produk Cokelat', 'Industri Pengolahan Hilir', 'Lampung Timur', 'Bandar Sribawono', 'Jl. Lintas Pantai Timur / Jl. Raya Sribawono', 'Beroperasi / Terverifikasi', 'Direktori Industri Mamin & Sertifikasi Halal MUI', 'Fasilitas pengolahan pangan berbahan dasar kakao dan cokelat olahan kemasan merek Conap.', 105.698, -5.2985),
(6, 'Pusat Pengembangan Kakao Lampung (BPSIP Lampung)', 'Balai Standarisasi & Riset Pascapanen Kakao', 'Riset, Benih & Edukasi', 'Kota Bandar Lampung', 'Rajabasa', 'Jl. ZA. Pagar Alam No. 1A, Rajabasa', 'Beroperasi / Terverifikasi', 'Badan Standardisasi Instrumen Pertanian (Kementan)', 'Lembaga riset pengujian mutu, bimbingan teknologi fermentasi, dan sertifikasi instrumen perkebunan kakao.', 105.2395, -5.367),
(7, 'Crave N Cloud Chocolate', 'Artisan Dessert & Kitchen Olahan Cokelat', 'Industri Pengolahan Hilir', 'Kota Bandar Lampung', 'Enggal', 'Jl. KH. Mas Mansur No. 22, Rawa Laut', 'Beroperasi / Terverifikasi', 'Google Maps Verified POI & Direktori Kuliner Lampung', 'Brand artisanal cokelat kekinian Lampung yang memproduksi aneka dessert cokelat premium, hampers, dan confectionary.', 105.2612, -5.4195),
(8, 'PT Olam Food Ingredients (ofi) Lampung Sourcing Hub', 'Gudang Konsolidasi & Sourcing Kakao Terintegrasi', 'Pengolahan & Ekspor', 'Lampung Selatan', 'Katibung', 'Kawasan Industri By Pass KM 14, Tarahan', 'Beroperasi / Terverifikasi', 'ofi Global & Disbun Lampung', 'Pusat penerimaan, quality grading, dan konsolidasi biji kakao bersertifikasi keberlanjutan (Rainforest Alliance / Fairtrade).', 105.341, -5.524),
(9, 'PT Louis Dreyfus Company (LDC) Lampung', 'Fasilitas Penggudangan & Perdagangan Komoditas Kakao', 'Pengolahan & Ekspor', 'Kota Bandar Lampung', 'Panjang', 'Jl. Soekarno Hatta KM 7, Kawasan Industri Panjang', 'Beroperasi / Terverifikasi', 'LDC Indonesia & Asosiasi Kakao', 'Terminal pergudangan dan penanganan rantai pasok ekspor komoditas kakao dan kopi Lampung.', 105.308, -5.462),
(10, 'Rumah Cokelat / UPH Koperasi Andan Jejama', 'Unit Pengolahan Hasil (UPH) & Sentra Eduwisata', 'UPH Pascapanen & Fermentasi', 'Pesawaran', 'Gedong Tataan', 'Jl. Ahmad Yani KM 23, Sukabanjar / Wiyono', 'Beroperasi / Terverifikasi', 'Dinas Perkebunan & Peternakan Kab. Pesawaran', 'Sentra pengolahan biji kakao lokal menjadi bubuk cokelat murni, lemak cokelat, permen, dan cokelat batangan merek Andan Jejama.', 105.098, -5.382),
(11, 'Solar Dryer Biji Kakao Pekon Ampai', 'Fasilitas Pengering Tenaga Surya (Solar Dryer)', 'UPH Pascapanen & Fermentasi', 'Pesawaran', 'Marga Punduh', 'Pekon Ampai, Marga Punduh', 'Beroperasi / Terverifikasi', 'Pemprov Lampung, OJK & PNM / Berita LKBN ANTARA', 'Alat pengering tenaga surya tertutup untuk menjamin kadar air biji kakao 7.5% pada musim hujan dan menaikkan harga jual petani.', 105.1807, -5.6545),
(12, 'UPH Fermentasi Kakao Gapoktan Tunas Baru', 'Kotak Fermentasi Kayu Bertingkat', 'UPH Pascapanen & Fermentasi', 'Pesawaran', 'Gedong Tataan', 'Desa Bogorejo, Gedong Tataan', 'Beroperasi / Terverifikasi', 'Dinas Pertanian Pesawaran & BPP Gedong Tataan', 'Unit fermentasi biji kakao basah 5-6 hari dengan pembalikan teratur untuk membentuk cita rasa cokelat unggul.', 105.125, -5.385),
(13, 'UPH Kakao Gapoktan Margo Rukun Tanggamus', 'Sentra Fermentasi & Sortasi Kakao Rakyat', 'UPH Pascapanen & Fermentasi', 'Tanggamus', 'Talang Padang', 'Pekon Sinar Banten, Talang Padang', 'Beroperasi / Terverifikasi', 'Disbunnak Tanggamus & Rikolto Indonesia', 'Sentra fermentasi kakao rujukan binaan dinas, melayani penyerapan panen petani lereng Gunung Tanggamus.', 104.7938, -5.3523),
(14, 'Sentra Pengeringan Surya Pesawaran Indah', 'Lantai Jemur Terpal UV & Rumah Kering', 'UPH Pascapanen & Fermentasi', 'Pesawaran', 'Way Ratai', 'Desa Pesawaran Indah, Way Ratai', 'Beroperasi / Terverifikasi', 'BPP Way Ratai & Disbunnak Pesawaran', 'Fasilitas pascapanen gabungan kelompok tani untuk penjemuran terkontrol dan sortasi mutu biji kakao.', 105.138, -5.549),
(15, 'UPH Kakao Way Ratai Bersama', 'Unit Pengolahan & Pengeringan Biji Kakao', 'UPH Pascapanen & Fermentasi', 'Pesawaran', 'Way Ratai', 'Desa Watusunu, Way Ratai', 'Beroperasi / Terverifikasi', 'Gapoktan Way Ratai & Berita Daerah', 'Pengolahan pascapanen kakao rakyat dengan kapasitas tampung 10 ton biji kakao per musim.', 105.1518, -5.5642),
(16, 'UPH Kakao Tri Mulyo Padang Cermin', 'Unit Pascapanen & Kotak Fermentasi', 'UPH Pascapanen & Fermentasi', 'Pesawaran', 'Padang Cermin', 'Desa Tri Mulyo, Padang Cermin', 'Beroperasi / Terverifikasi', 'Penyuluh Pertanian Padang Cermin', 'Penanganan pascapanen kebun kakao rakyat pesisir Teluk Lampung bagian barat.', 105.1421, -5.5385),
(17, 'Pusat Pengepul & Sortir Kakao Kedondong', 'Gudang Pembelian & Sortir Biji Kakao', 'Gudang & Logistik', 'Pesawaran', 'Kedondong', 'Jl. Raya Kedondong, Pasar Kedondong', 'Beroperasi / Terverifikasi', 'Asosiasi Pedagang Komoditas Pesawaran', 'Hub logistik pengumpul biji kakao kering dari petani perbukitan Kedondong dan Way Khilau.', 105.0124, -5.5302),
(18, 'UPH Olahan Cokelat Khagom Way Lima', 'Pengolahan Bubuk & Pasta Cokelat Skala IKM', 'Industri Pengolahan Hilir', 'Pesawaran', 'Way Lima', 'Desa Baturaja, Way Lima', 'Beroperasi / Terverifikasi', 'Diskoperindag Pesawaran', 'Unit hilirisasi kakao rakyat menjadi bubuk minuman cokelat dan pasta olahan lokal.', 105.0741, -5.3812),
(19, 'Sentra Kakao Agroforestri Hanura', 'Pascapanen & Kebun Edukasi Kakao Organik', 'UPH Pascapanen & Fermentasi', 'Pesawaran', 'Teluk Pandan', 'Desa Hanura / Gebang, Teluk Pandan', 'Beroperasi / Terverifikasi', 'Kelompok Tani Hanura & Desa Wisata', 'Pengolahan kakao sistem agroforestri tumpang sari dengan tanaman hutan lindung dan tanaman buah.', 105.2382, -5.5338),
(20, 'Sentra Pengeringan Surya Sumberejo Tanggamus', 'Solar Dome Dryer Kakao Terpadu', 'UPH Pascapanen & Fermentasi', 'Tanggamus', 'Sumberejo', 'Pekon Simpang Kanan, Sumberejo', 'Beroperasi / Terverifikasi', 'Disbunnak Tanggamus', 'Fasilitas solar dome dryer binaan pemkab untuk pengeringan biji kakao higienis tanpa polusi asap.', 104.7925, -5.334),
(21, 'UPH & Olahan Cokelat Tanggamus Jaya (Gisting)', 'Unit Produksi Bubuk & Pasta Cokelat', 'Industri Pengolahan Hilir', 'Tanggamus', 'Gisting', 'Jl. Raya Gisting, Gisting Bawah', 'Beroperasi / Terverifikasi', 'IKM Binaan Disperindag Tanggamus', 'Pengolahan biji kakao dataran tinggi Tanggamus menjadi bubuk minuman cokelat kemasan khas wisata Gisting.', 104.7377, -5.4382),
(22, 'Pusat Pengepul Kakao Talang Padang', 'Gudang Penampung & Uji Kadar Air Kakao', 'Gudang & Logistik', 'Tanggamus', 'Talang Padang', 'Jl. Lintas Barat, Pasar Talang Padang', 'Beroperasi / Terverifikasi', 'Pedagang Pengumpul Tanggamus', 'Gudang penampung utama biji kakao kering dari sentra perkebunan Tanggamus sebelum dikirim ke Bandar Lampung.', 104.758, -5.3475),
(23, 'Sentra Pascapanen Kakao Semaka', 'Fasilitas Fermentasi & Penjemuran', 'UPH Pascapanen & Fermentasi', 'Tanggamus', 'Semaka', 'Pekon Kanoman, Semaka', 'Beroperasi / Terverifikasi', 'Disbunnak Tanggamus', 'Unit penanganan panen kakao rakyat di wilayah barat Tanggamus perbatasan Pesisir Barat.', 104.532, -5.461),
(24, 'Waleu Chocolate & Gallery Lampung', 'Rumah Produksi & Galeri Cokelat Oleh-Oleh', 'Industri Pengolahan Hilir', 'Kota Bandar Lampung', 'Teluk Betung Utara', 'Jl. Wolter Monginsidi No. 56, Pengajaran', 'Beroperasi / Terverifikasi', 'Google Maps Verified & Dinas Pariwisata Bandar Lampung', 'Produsen dan galeri cokelat artisanal oleh-oleh khas Lampung dengan bahan baku 100% biji kakao petani Lampung.', 105.253, -5.4342),
(25, 'Pusat Riset & Galeri Cokelat Sukadanaham', 'Display Room, Edukasi & Pengolahan Cokelat', 'Riset, Benih & Edukasi', 'Kota Bandar Lampung', 'Tanjung Karang Barat', 'Jl. Raden Imba Kusuma, Sukadanaham', 'Beroperasi / Terverifikasi', 'Disbun Prov. Lampung & Asosiasi Kakao', 'Galeri display produk olahan cokelat UMKM seluruh kabupaten di Lampung dan pusat studi hilirisasi perkebunan.', 105.2345, -5.4215),
(26, 'UPH Kakao Gapoktan Tani Makmur Sidomulyo', 'Unit Pascapanen, Fermentasi & Sortasi', 'UPH Pascapanen & Fermentasi', 'Lampung Selatan', 'Sidomulyo', 'Desa Sidorejo, Sidomulyo', 'Beroperasi / Terverifikasi', 'Dinas Tanaman Pangan Hortikultura & Perkebunan Lamsel', 'Sentra fermentasi dan penjemuran kakao rakyat wilayah sentra tengah Lampung Selatan.', 105.575, -5.648),
(27, 'Hub Logistik & Pergudangan Kakao Bakauheni', 'Terminal Konsolidasi Kargo Ekspor Antar-Pulau', 'Gudang & Logistik', 'Lampung Selatan', 'Bakauheni', 'Area Pelabuhan Penyeberangan Bakauheni', 'Beroperasi / Terverifikasi', 'Kadin & PT ASDP Indonesia Ferry', 'Hub penyeberangan kargo logistik biji kakao Lampung menuju pabrik industri pengolahan di Pulau Jawa.', 105.7497, -5.8633),
(28, 'Rencana Kawasan Industri Kakao Terpadu (50 Ha)', 'Kawasan Industri Hilirisasi Skala Ekspor', 'Rencana Kawasan Industri', 'Lampung Timur', 'Mataram Baru', 'Kawasan Industri Mataram Baru / Batanghari', 'Rencana Pengembangan', 'Pemprov Lampung, PT MAUP & Bühler Group (Swiss)', 'Rencana kawasan industri hilirisasi kakao 50 Ha berstandar internasional untuk memproduksi pasta, bubuk, dan cocoa butter kualitas ekspor Eropa.', 105.751, -5.2815);

-- 4. Tabel Harga Produsen Kakao (Tabel 2.35 Kementan RI Hal 51/78)
DROP TABLE IF EXISTS `harga_kakao`;
CREATE TABLE `harga_kakao` (
  `id_harga` INT AUTO_INCREMENT PRIMARY KEY,
  `tahun` INT NOT NULL UNIQUE,
  `harga` INT NOT NULL,
  `harga_nasional` INT DEFAULT NULL,
  `satuan` VARCHAR(50) NOT NULL DEFAULT 'Rp/Kg',
  `sumber_data` VARCHAR(255) NOT NULL DEFAULT 'Pusdatin Kementan RI 2024 (Tabel 2.35 Hal 51/78)',
  `status_data` ENUM('AKTUAL', 'SIMULASI') NOT NULL DEFAULT 'AKTUAL',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `harga_kakao` (`tahun`, `harga`, `harga_nasional`, `satuan`, `sumber_data`, `status_data`) VALUES
(2019, 19603, 20215, 'Rp/Kg', 'Pusdatin Kementan RI 2024 (Tabel 2.35 Hal 51/78)', 'AKTUAL'),
(2020, 19740, 20447, 'Rp/Kg', 'Pusdatin Kementan RI 2024 (Tabel 2.35 Hal 51/78)', 'AKTUAL'),
(2021, 21558, 20967, 'Rp/Kg', 'Pusdatin Kementan RI 2024 (Tabel 2.35 Hal 51/78)', 'AKTUAL'),
(2022, 21917, 21249, 'Rp/Kg', 'Pusdatin Kementan RI 2024 (Tabel 2.35 Hal 51/78)', 'AKTUAL'),
(2023, 25284, 23670, 'Rp/Kg', 'Pusdatin Kementan RI 2024 (Tabel 2.35 Hal 51/78)', 'AKTUAL');

SET FOREIGN_KEY_CHECKS = 1;
