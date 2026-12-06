<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title><?= htmlspecialchars($appTitle ?? 'GeoKaKao WebGIS') ?></title>
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
  <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
  <link rel="stylesheet" href="css/style.css">
</head>
<body>
  <div id="app">
    <!-- SIDEBAR -->
    <aside id="sidebar">
      <div class="sidebar-header">
        <div class="badge-group">
          <span class="badge"><i class="fa-solid fa-graduation-cap"></i> KELOMPOK IK-13 • UNILA</span>
          <span class="db-badge" id="db-status-badge"><i class="fa-solid fa-database"></i> Memeriksa DB...</span>
        </div>
        <h1><i class="fa-solid fa-seedling"></i> GeoKaKao Lampung</h1>
        <p>Sistem Pendukung Keputusan Berbasis WebGIS untuk Penentuan Wilayah Prioritas Sentra Kakao Provinsi Lampung</p>
      </div>

      <div class="sidebar-content">
        <!-- RUNTUN WAKTU DINAMIS -->
        <div class="timeline-card">
          <div class="timeline-title">
            <span><i class="fa-solid fa-clock-rotate-left"></i> Runtun Waktu Dinamis</span>
            <span class="active-year-pill" id="active-year-badge">Tahun 2023</span>
          </div>
          <div class="year-buttons" id="year-buttons-container"></div>
          <div id="incomplete-warning" class="incomplete-alert" style="display:none;">
            <i class="fa-solid fa-triangle-exclamation"></i> Data periode ini belum lengkap (15 kab/kota). Wilayah tanpa data tidak dianggap nol.
          </div>
          <div class="timeline-actions">
            <button class="anim-btn" id="play-btn" onclick="togglePlayAnimation()">
              <i class="fa-solid fa-play"></i> Putar
            </button>
            <button class="demo-input-btn" onclick="openStatistikModal()">
              <i class="fa-solid fa-plus-circle"></i> Kelola Data Periode
            </button>
            <button class="dss-btn-sm" onclick="openDssModal()" title="Analisis MCDA & DSS">
              <i class="fa-solid fa-award"></i> DSS
            </button>
          </div>
        </div>

        <!-- GRAFIK HARGA PRODUSEN -->
        <div class="price-box">
          <div class="price-box-title">
            <span><i class="fa-solid fa-chart-line"></i> Harga Produsen (Kementan Hal 51/78)</span>
            <span class="sim-tag" id="price-sim-badge">AKTUAL</span>
          </div>
          <div class="price-val-row">
            <div>
              <div class="price-current" id="price-display">Rp 25.284 / Kg</div>
              <div class="price-sub" id="price-sub-label">Acuan Provinsi Lampung 2023</div>
            </div>
            <div class="price-growth" id="price-growth-display">+15,36% YoY</div>
          </div>
          <div class="chart-container-price">
            <canvas id="chartPrice"></canvas>
          </div>
        </div>

        <!-- RINGKASAN STATISTIK -->
        <div class="stat-grid">
          <div class="stat-card">
            <div class="label">Total Produksi</div>
            <div class="val" id="stat-prod">-</div>
            <div class="sub" id="stat-prod-sub">Disbun Prov. Lampung</div>
          </div>
          <div class="stat-card">
            <div class="label">Total Luas Lahan</div>
            <div class="val" id="stat-luas">-</div>
            <div class="sub">Perkebunan Rakyat</div>
          </div>
          <div class="stat-card">
            <div class="label">Rata-rata Hasil</div>
            <div class="val" id="stat-prdk">-</div>
            <div class="sub">Produktivitas Wilayah</div>
          </div>
          <div class="stat-card accent">
            <div class="label">Sentra Terbesar</div>
            <div class="val" id="stat-sentra">-</div>
            <div class="sub" id="stat-sentra-sub">-</div>
          </div>
        </div>

        <!-- NAVIGASI 5 PETA WAJIB + P6 -->
        <div class="section-title"><i class="fa-solid fa-layer-group"></i> Navigasi Peta Wajib (P1–P6 QGIS)</div>

        <button class="theme-btn" id="btn-theme-admin" onclick="setThematic('admin')">
          <i class="fa-solid fa-map" style="color:#475569;"></i>
          <div>
            <div>P1. Peta Lokasi Studi (Administrasi)</div>
            <span>Batas 15 Kab/Kota, Ibukota & Jalan Nasional (Nominal)</span>
          </div>
        </button>

        <button class="theme-btn" id="btn-theme-fasilitas" onclick="setThematic('fasilitas')">
          <i class="fa-solid fa-industry" style="color:#7c3aed;"></i>
          <div>
            <div>P2. Peta Tematik Kualitatif (28 Fasilitas)</div>
            <span>Unique Values Korokromatik Digitasi Mandiri</span>
          </div>
        </button>

        <button class="theme-btn" id="btn-theme-produksi" onclick="setThematic('produksi')">
          <i class="fa-solid fa-cubes" style="color:#dc2626;"></i>
          <div>
            <div>P3. Peta Kuantitatif Produksi (Ton)</div>
            <span>Simbol Titik Proporsional Tanpa Kelas (Centroid)</span>
          </div>
        </button>

        <button class="theme-btn" id="btn-theme-prioritas" onclick="setThematic('prioritas')">
          <i class="fa-solid fa-award" style="color:#1b7837;"></i>
          <div>
            <div>P4. Peta Hasil Analisis MCDA (Prioritas)</div>
            <span>Koroplet Ordinal 3 Kelas (40% Prod, 35% Luas, 25% Hasil)</span>
          </div>
        </button>

        <button class="theme-btn active" id="btn-theme-harga" onclick="setThematic('harga')">
          <i class="fa-solid fa-sack-dollar" style="color:#d97706;"></i>
          <div>
            <div>P5. Peta Dinamis WebGIS (Harga Kakao) <span class="sim-tag">SIMULASI KAB</span></div>
            <span>Koroplet Manual 5 Kelas & Slider Runtun Waktu</span>
          </div>
        </button>

        <button class="theme-btn" id="btn-theme-luas" onclick="setThematic('luas')">
          <i class="fa-solid fa-tree" style="color:#10b981;"></i>
          <div>
            <div>P6. Peta Tambahan Luas Areal (Ha)</div>
            <span>Simbol Titik Proporsional Luas Perkebunan (Centroid)</span>
          </div>
        </button>

        <button class="theme-btn" id="btn-theme-produktivitas" onclick="setThematic('produktivitas')">
          <i class="fa-solid fa-bolt" style="color:#ea580c;"></i>
          <div>
            <div>Produktivitas Lahan (Kg/Ha)</div>
            <span>Koroplet Rasio Relatif Efisiensi Lahan</span>
          </div>
        </button>

        <!-- OVERLAY & FILTER FASILITAS -->
        <div class="section-title"><i class="fa-solid fa-sliders"></i> Overlay & Kelola Digitasi</div>
        <div class="toggle-row">
          <span><i class="fa-solid fa-industry" style="color:#7c3aed;"></i> Layer Fasilitas Pascapanen</span>
          <label class="switch"><input type="checkbox" id="toggle-fasilitas" checked onchange="renderOverlays()"><span class="slider"></span></label>
        </div>
        <div class="filter-row">
          <select id="filter-kategori-fasilitas" onchange="loadFasilitas()">
            <option value="Semua">Semua Kategori Fasilitas</option>
            <option value="UPH Pascapanen & Fermentasi">UPH Pascapanen & Fermentasi</option>
            <option value="Industri Pengolahan Hilir">Industri Pengolahan Hilir</option>
            <option value="Pengolahan & Ekspor">Pengolahan & Ekspor</option>
            <option value="Riset, Benih & Edukasi">Riset, Benih & Edukasi</option>
            <option value="Gudang & Logistik">Gudang & Logistik</option>
            <option value="Rencana Kawasan Industri">Rencana Kawasan Industri</option>
          </select>
          <button class="btn-mini-add" onclick="openFasilitasModal()"><i class="fa-solid fa-map-pin"></i> + Titik</button>
        </div>
        <div class="toggle-row">
          <span><i class="fa-solid fa-road" style="color:#ea580c;"></i> Jaringan Jalan Nasional & Tol (BIG)</span>
          <label class="switch"><input type="checkbox" id="toggle-jalan" checked onchange="renderOverlays()"><span class="slider"></span></label>
        </div>
        <div class="toggle-row">
          <span><i class="fa-solid fa-building-flag" style="color:#0284c7;"></i> Pusat Pemerintahan / Ibukota</span>
          <label class="switch"><input type="checkbox" id="toggle-ibukota" checked onchange="renderOverlays()"><span class="slider"></span></label>
        </div>
        <div class="toggle-row">
          <span><i class="fa-solid fa-circle-dot" style="color:#dc2626;"></i> Centroid Nilai Wilayah</span>
          <label class="switch"><input type="checkbox" id="toggle-centroid" checked onchange="renderCentroids()"><span class="slider"></span></label>
        </div>

        <!-- LEGENDA DINAMIS -->
        <div class="legend-box" id="legend-container"></div>
      </div>

      <div class="sidebar-footer">
        <strong>Kelompok IK-13 (S1 Ilmu Komputer FMIPA Unila):</strong><br>
        Elisa Tisya N. • Ikbal Feri A. • Alyssa Putri H.<br>
        <strong>DSS Untuk:</strong> Dinas Perkebunan Prov. Lampung & Pemda Kab/Kota
      </div>
    </aside>

    <!-- MAP CANVAS -->
    <main id="map-wrapper">
      <div id="map"></div>

      <!-- KARTU JUDUL PETA & METADATA KARTOGRAFI (KONSISTEN QGIS) -->
      <div class="map-header-overlay">
        <h2 id="overlayMapTitle">P5. Peta Perkembangan Harga Produsen Kakao</h2>
        <p id="overlayMapSub">Memuat data dari database MySQL...</p>
        <div class="map-meta-tags" id="overlayMapMeta"></div>
      </div>

      <!-- TOMBOL MENU MOBILE & NAVIGASI PETA DUNIA / INDONESIA / BASEMAP -->
      <button id="mobile-menu-btn" class="mobile-menu-btn" onclick="toggleMobileSidebar()">
        <i class="fa-solid fa-bars"></i> Menu & Data
      </button>

      <div class="map-nav-bar">
        <button onclick="zoomToRegion('lampung')" title="Fokus Provinsi Lampung"><i class="fa-solid fa-crosshairs"></i> Lampung</button>
        <button onclick="zoomToRegion('indonesia')" title="Lihat Peta Indonesia"><i class="fa-solid fa-earth-asia"></i> Indonesia</button>
        <button onclick="zoomToRegion('world')" title="Lihat Peta Dunia"><i class="fa-solid fa-globe"></i> Dunia</button>
        <select id="basemap-select" onchange="switchBasemap(this.value)" title="Pilih Peta Dasar">
          <option value="carto">Peta Bersih (Carto)</option>
          <option value="osm">OpenStreetMap (Dunia)</option>
          <option value="esri">Satelit (ESRI)</option>
        </select>
      </div>

      <!-- ARAH UTARA (NORTH ARROW) -->
      <div class="north-arrow-box" title="Arah Utara">
        <div class="na-n">U</div>
        <div class="na-arrow"><i class="fa-solid fa-location-arrow" style="transform: rotate(-45deg);"></i></div>
      </div>
    </main>
  </div>

  <!-- MODAL KELOLA DATA PERIODE DINAMIS (STATISTIK + HARGA) -->
  <div class="modal-overlay" id="statistikModal">
    <div class="modal-box modal-lg">
      <div class="modal-header">
        <h2><i class="fa-solid fa-database"></i> Kelola Data Kakao & Tambah Periode Baru</h2>
        <span onclick="closeStatistikModal()" class="modal-close"><i class="fa-solid fa-xmark"></i></span>
      </div>
      <div class="modal-body">
        <div class="tabs-bar">
          <button class="tab-btn active" onclick="switchModalTab('tab-single', this)">Input / Edit Per Kabupaten</button>
          <button class="tab-btn" onclick="switchModalTab('tab-harga', this)">Input Harga Provinsi</button>
          <button class="tab-btn" onclick="switchModalTab('tab-list', this)">Daftar Data Periode Aktif</button>
        </div>

        <div id="tab-single" class="tab-pane active">
          <form id="formStatistik" onsubmit="submitStatistik(event)">
            <div class="form-row-2">
              <div class="form-group">
                <label>Tahun Periode</label>
                <input type="number" id="statTahun" value="2024" min="2000" max="2100" required>
              </div>
              <div class="form-group">
                <label>Kabupaten / Kota</label>
                <select id="statKabupaten" required></select>
              </div>
            </div>
            <div class="form-row-3">
              <div class="form-group">
                <label>Produksi (Ton)</label>
                <input type="number" step="0.01" min="0" id="statProduksi" required>
              </div>
              <div class="form-group">
                <label>Luas Areal (Ha)</label>
                <input type="number" step="0.01" min="0" id="statLuas" required>
              </div>
              <div class="form-group">
                <label>Produktivitas (Kg/Ha)</label>
                <input type="number" step="0.01" min="0" id="statProduktivitas" required>
              </div>
            </div>
            <div class="form-row-2">
              <div class="form-group">
                <label>Sumber Data</label>
                <input type="text" id="statSumber" value="Input Dinamis Presentasi WebGIS" required>
              </div>
              <div class="form-group">
                <label>Status Data</label>
                <select id="statStatus">
                  <option value="SIMULASI">SIMULASI</option>
                  <option value="AKTUAL">AKTUAL</option>
                </select>
              </div>
            </div>
            <div class="modal-actions-inline">
              <button type="submit" class="btn-apply"><i class="fa-solid fa-save"></i> Simpan ke MySQL</button>
            </div>
          </form>
        </div>

        <div id="tab-harga" class="tab-pane" style="display:none;">
          <form id="formHarga" onsubmit="submitHarga(event)">
            <div class="form-row-2">
              <div class="form-group">
                <label>Tahun Periode</label>
                <input type="number" id="hargaTahun" value="2024" min="2000" max="2100" required>
              </div>
              <div class="form-group">
                <label>Harga Produsen Lampung (Rp/Kg)</label>
                <input type="number" id="hargaNilai" value="32500" min="1" required>
              </div>
            </div>
            <div class="form-row-2">
              <div class="form-group">
                <label>Sumber Data</label>
                <input type="text" id="hargaSumber" value="Simulasi Proyeksi Kementan 2024" required>
              </div>
              <div class="form-group">
                <label>Status Data</label>
                <select id="hargaStatus">
                  <option value="SIMULASI">SIMULASI</option>
                  <option value="AKTUAL">AKTUAL</option>
                </select>
              </div>
            </div>
            <div class="modal-actions-inline">
              <button type="submit" class="btn-apply"><i class="fa-solid fa-save"></i> Simpan Harga ke MySQL</button>
            </div>
          </form>
        </div>

        <div id="tab-list" class="tab-pane" style="display:none;">
          <div id="statistikTableContainer" class="table-scroll"></div>
        </div>
      </div>
    </div>
  </div>

  <!-- MODAL KELOLA FASILITAS (CRUD DIGITASI) -->
  <div class="modal-overlay" id="fasilitasModal">
    <div class="modal-box">
      <div class="modal-header">
        <h2 id="fasModalTitle"><i class="fa-solid fa-map-pin"></i> Tambah / Edit Fasilitas Kakao</h2>
        <span onclick="closeFasilitasModal()" class="modal-close"><i class="fa-solid fa-xmark"></i></span>
      </div>
      <div class="modal-body">
        <form id="formFasilitas" onsubmit="submitFasilitas(event)">
          <input type="hidden" id="fasId">
          <div class="form-group">
            <label>Nama Fasilitas</label>
            <input type="text" id="fasNama" required>
          </div>
          <div class="form-row-2">
            <div class="form-group">
              <label>Kategori</label>
              <select id="fasKategori" required>
                <option value="UPH Pascapanen & Fermentasi">UPH Pascapanen & Fermentasi</option>
                <option value="Industri Pengolahan Hilir">Industri Pengolahan Hilir</option>
                <option value="Pengolahan & Ekspor">Pengolahan & Ekspor</option>
                <option value="Riset, Benih & Edukasi">Riset, Benih & Edukasi</option>
                <option value="Gudang & Logistik">Gudang & Logistik</option>
                <option value="Rencana Kawasan Industri">Rencana Kawasan Industri</option>
              </select>
            </div>
            <div class="form-group">
              <label>Kabupaten / Kota</label>
              <input type="text" id="fasKabupaten" required>
            </div>
          </div>
          <div class="form-row-2">
            <div class="form-group">
              <label>Longitude (klik peta untuk isi otomatis)</label>
              <input type="number" step="0.000001" id="fasLon" required>
            </div>
            <div class="form-group">
              <label>Latitude</label>
              <input type="number" step="0.000001" id="fasLat" required>
            </div>
          </div>
          <div class="form-group">
            <label>Sumber Verifikasi</label>
            <input type="text" id="fasSumber" value="Digitasi Mandiri WebGIS" required>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn-cancel" onclick="closeFasilitasModal()">Batal</button>
            <button type="submit" class="btn-apply"><i class="fa-solid fa-save"></i> Simpan Fasilitas</button>
          </div>
        </form>
      </div>
    </div>
  </div>

  <!-- MODAL HASIL ANALISIS MCDA & DSS -->
  <div class="modal-overlay" id="dssModal">
    <div class="modal-box modal-lg">
      <div class="modal-header dss-hdr">
        <h2><i class="fa-solid fa-award"></i> Hasil Analisis Prioritas MCDA & Rekomendasi DSS</h2>
        <span onclick="closeDssModal()" class="modal-close"><i class="fa-solid fa-xmark"></i></span>
      </div>
      <div class="modal-body">
        <p style="font-size:11.5px; margin-bottom:8px;">
          <strong>Pengguna Keputusan (DSS):</strong> Dinas Perkebunan Provinsi Lampung & Pemerintah Kabupaten/Kota.<br>
          <strong>Rumus MCDA:</strong> <code>Skor = 0.40 × Norm(Produksi) + 0.35 × Norm(Luas) + 0.25 × Norm(Produktivitas)</code>
        </p>
        <div id="mcdaTableContainer" class="table-scroll"></div>
      </div>
    </div>
  </div>

  <div class="toast" id="toastMsg"></div>

  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <script src="js/app.js"></script>
</body>
</html>
