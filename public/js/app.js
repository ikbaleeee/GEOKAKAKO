/**
 * GeoKaKao MVC Frontend Controller (public/js/app.js)
 * Seluruh data atribut diambil secara dinamis dari MySQL melalui routes/api.php.
 */

const API_BASE = 'api.php';

let geoKabupaten = null;
let geoCentroid = null;
let geoJalan = null;
let geoIbukota = null;

let dbKabupaten = [];
let dbYears = [];
let dbStatistik = [];
let dbMcda = [];
let dbFasilitas = [];
let dbHarga = [];

let currentYear = 2023;
let currentThematic = 'harga';
let isPlaying = false;
let playInterval = null;
let priceChart = null;

const map = L.map('map', { center: [-5.02, 105.15], zoom: 8.6, zoomSnap: 0.2, minZoom: 2 });

const basemaps = {
  carto: L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
    attribution: '&copy; OSM &copy; CartoDB &copy; BIG &copy; Disbun Lampung &copy; Kementan RI'
  }),
  osm: L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors'
  }),
  esri: L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
    attribution: '&copy; Esri World Imagery'
  })
};
let activeBasemap = basemaps.carto.addTo(map);

function switchBasemap(key) {
  if (activeBasemap) map.removeLayer(activeBasemap);
  activeBasemap = basemaps[key] || basemaps.carto;
  activeBasemap.addTo(map);
}

function zoomToRegion(region) {
  if (region === 'lampung') map.flyTo([-5.02, 105.15], 8.6, { duration: 1.0 });
  else if (region === 'indonesia') map.flyTo([-2.5, 118.0], 5, { duration: 1.2 });
  else map.flyTo([0, 20], 2, { duration: 1.2 });
}

function toggleMobileSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
}
L.control.scale({ imperial: false, position: 'bottomleft' }).addTo(map);

let polygonLayer = null;
let centroidLayer = null;
let fasilitasLayer = null;
let jalanLayer = null;
let capitalsLayer = null;

// Klik peta untuk mengisi koordinat pada modal fasilitas
map.on('click', (e) => {
  const modal = document.getElementById('fasilitasModal');
  if (modal.style.display === 'flex') {
    document.getElementById('fasLon').value = e.latlng.lng.toFixed(6);
    document.getElementById('fasLat').value = e.latlng.lat.toFixed(6);
    showToast('Koordinat dari peta berhasil diisi!', false);
  }
});

async function apiFetch(endpoint, options = {}) {
  const res = await fetch(`${API_BASE}?endpoint=${endpoint}`, options);
  const json = await res.json();
  if (!res.ok || json.status === 'error') {
    throw new Error(json.message || 'Gagal berkomunikasi dengan server API.');
  }
  return json;
}

function showToast(msg, isError = false) {
  const t = document.getElementById('toastMsg');
  t.innerHTML = msg;
  t.className = isError ? 'toast error' : 'toast';
  t.style.display = 'block';
  setTimeout(() => { t.style.display = 'none'; }, 5000);
}

async function bootstrap() {
  try {
    await apiFetch('health');
    const badge = document.getElementById('db-status-badge');
    badge.innerHTML = '<i class="fa-solid fa-database"></i> MySQL Terhubung';
    badge.classList.remove('error');

    // Muat GeoJSON geometri dasar
    const [gKab, gCent, gJln, gIbu] = await Promise.all([
      fetch('geojson/kabupaten.geojson').then(r => r.json()),
      fetch('geojson/centroid.geojson').then(r => r.json()),
      fetch('geojson/jalan.geojson').then(r => r.json()),
      fetch('geojson/ibukota.geojson').then(r => r.json()),
    ]);
    geoKabupaten = gKab;
    geoCentroid = gCent;
    geoJalan = gJln;
    geoIbukota = gIbu;

    // Muat data awal dari MySQL
    const [kabRes, yrRes, hrgRes] = await Promise.all([
      apiFetch('kabupaten'),
      apiFetch('tahun'),
      apiFetch('harga'),
    ]);

    dbKabupaten = kabRes.data;
    dbYears = yrRes.data;
    dbHarga = hrgRes.data;

    populateKabupatenSelect();
    renderYearButtons();
    initPriceChart();

    if (dbYears.length > 0) {
      const has2023 = dbYears.some(y => y.tahun === 2023);
      currentYear = has2023 ? 2023 : dbYears[dbYears.length - 1].tahun;
    }

    await Promise.all([loadYearData(currentYear), loadFasilitas()]);
  } catch (err) {
    const badge = document.getElementById('db-status-badge');
    badge.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i> DB Error';
    badge.classList.add('error');
    showToast(`Koneksi Database Gagal: ${err.message}`, true);
  }
}

function populateKabupatenSelect() {
  const sel = document.getElementById('statKabupaten');
  sel.innerHTML = dbKabupaten.map(k => `<option value="${k.id_kabupaten}">${k.nama_kabupaten}</option>`).join('');
}

function renderYearButtons() {
  const c = document.getElementById('year-buttons-container');
  c.innerHTML = dbYears.map(y => {
    const isSim = y.status_periode === 'SIMULASI';
    const cls = `year-btn ${y.tahun === currentYear ? 'active' : ''} ${isSim ? 'sim-yr' : ''}`;
    const lbl = isSim ? `${y.tahun}*` : `${y.tahun}`;
    return `<button class="${cls}" onclick="setYear(${y.tahun})">${lbl}</button>`;
  }).join('');
}

async function setYear(yr) {
  currentYear = yr;
  renderYearButtons();
  await loadYearData(yr);
}

async function loadYearData(yr) {
  const [statRes, mcdaRes] = await Promise.all([
    apiFetch(`statistik&tahun=${yr}`),
    apiFetch(`mcda&tahun=${yr}`),
  ]);
  dbStatistik = statRes.data;
  dbMcda = mcdaRes.data;

  const yrMeta = dbYears.find(y => y.tahun === yr);
  const isSim = yrMeta && yrMeta.status_periode === 'SIMULASI';
  document.getElementById('active-year-badge').innerText = isSim ? `${yr} (SIMULASI)` : `Tahun ${yr}`;
  document.getElementById('incomplete-warning').style.display = statRes.lengkap ? 'none' : 'block';

  updatePriceBox();
  updateStats();
  renderPolygons();
  renderCentroids();
  renderStatistikTable();
  renderMcdaTable();
}

async function loadFasilitas() {
  const kat = document.getElementById('filter-kategori-fasilitas').value;
  const res = await apiFetch(`fasilitas&kategori=${encodeURIComponent(kat)}`);
  dbFasilitas = res.data;
  renderOverlays();
}

function initPriceChart() {
  const ctx = document.getElementById('chartPrice').getContext('2d');
  priceChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: dbHarga.map(h => h.status_data === 'SIMULASI' ? `${h.tahun}*` : `${h.tahun}`),
      datasets: [
        {
          label: 'Lampung (Rp/Kg)',
          data: dbHarga.map(h => h.harga),
          borderColor: '#16a34a',
          backgroundColor: 'rgba(22,163,74,0.15)',
          borderWidth: 2.2,
          fill: true,
          tension: 0.25,
        },
        {
          label: 'Nasional (Rp/Kg)',
          data: dbHarga.map(h => h.harga_nasional),
          borderColor: '#94a3b8',
          borderDash: [4, 4],
          borderWidth: 1.5,
          fill: false,
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { position: 'top', labels: { boxWidth: 10, font: { size: 9 } } } },
      scales: {
        y: { ticks: { font: { size: 8.5 }, callback: v => (v / 1000) + 'k' } },
        x: { ticks: { font: { size: 8.5 } } }
      }
    }
  });
}

function updatePriceBox() {
  const h = dbHarga.find(x => Number(x.tahun) === currentYear);
  if (h) {
    document.getElementById('price-display').innerText = `Rp ${Number(h.harga).toLocaleString('id-ID')} / Kg`;
    document.getElementById('price-sub-label').innerText = `${h.sumber_data} (${h.tahun})`;
    document.getElementById('price-sim-badge').innerText = h.status_data;
  } else {
    document.getElementById('price-display').innerText = 'Belum Ada Data Harga';
    document.getElementById('price-sub-label').innerText = `Periode ${currentYear}`;
    document.getElementById('price-sim-badge').innerText = 'KOSONG';
  }
}

function updateStats() {
  const valid = dbStatistik.filter(r => r.id_statistik !== null);
  let totProd = 0, totLuas = 0, topName = '-', maxProd = -1;
  valid.forEach(r => {
    const p = Number(r.produksi_ton);
    const l = Number(r.luas_areal_ha);
    totProd += p;
    totLuas += l;
    if (p > maxProd) { maxProd = p; topName = r.nama_kabupaten; }
  });
  const avgPrdk = totLuas > 0 ? Math.round((totProd * 1000) / totLuas) : 0;
  const pct = totProd > 0 ? ((maxProd / totProd) * 100).toFixed(1) : 0;

  document.getElementById('stat-prod').innerHTML = `${Math.round(totProd).toLocaleString('id-ID')} <span>Ton</span>`;
  document.getElementById('stat-luas').innerHTML = `${Math.round(totLuas).toLocaleString('id-ID')} <span>Ha</span>`;
  document.getElementById('stat-prdk').innerHTML = `${avgPrdk} <span>Kg/Ha</span>`;
  document.getElementById('stat-sentra').innerText = topName.replace('Kabupaten ', '');
  document.getElementById('stat-sentra-sub').innerText = maxProd >= 0 ? `${Math.round(maxProd).toLocaleString('id-ID')} Ton (${pct}%)` : '-';
}

// Faktor spasial untuk disagregasi harga per kabupaten (konsisten dengan QGIS P5)
const KAB_FACTORS = {
  'Tulang Bawang Barat': 0.965, 'Kota Bandar Lampung': 1.022, 'Lampung Selatan': 1.018,
  'Lampung Tengah': 0.996, 'Lampung Timur': 0.998, 'Lampung Utara': 0.982,
  'Lampung Barat': 0.975, 'Pesisir Barat': 0.972, 'Tulang Bawang': 0.968,
  'Pesawaran': 1.025, 'Tanggamus': 1.012, 'Pringsewu': 1.005,
  'Kota Metro': 1.002, 'Way Kanan': 0.978, 'Mesuji': 0.960
};

function getKabPrice(namaKab) {
  const h = dbHarga.find(x => Number(x.tahun) === currentYear);
  if (!h) return null;
  let factor = 1.0;
  for (const k in KAB_FACTORS) {
    if (namaKab.includes(k)) { factor = KAB_FACTORS[k]; break; }
  }
  return Math.round(Number(h.harga) * factor);
}

function getColorForTheme(kode) {
  if (currentThematic === 'admin' || currentThematic === 'fasilitas' || currentThematic === 'produksi' || currentThematic === 'luas') {
    return '#f9fafb'; // Sesuai QGIS P1, P2, P3, P6: poligon dasar putih/abu terang
  }
  const stat = dbStatistik.find(s => s.kode_kabupaten === kode);
  const mcda = dbMcda.find(m => m.kode_kabupaten === kode);

  if (currentThematic === 'prioritas') {
    if (!mcda || !mcda.data_tersedia) return '#f1f5f9';
    if (mcda.prioritas === 'Tinggi') return '#1b7837';
    if (mcda.prioritas === 'Sedang') return '#fdb863';
    return '#d9d9d9';
  }
  if (currentThematic === 'harga') {
    const nama = stat ? stat.nama_kabupaten : '';
    const hrg = getKabPrice(nama);
    if (hrg === null) return '#f1f5f9';
    return hrg >= 30000 ? '#581c87' :
           hrg >= 25800 ? '#991b1b' :
           hrg >= 25500 ? '#dc2626' :
           hrg >= 25000 ? '#ea580c' :
           hrg >= 24500 ? '#f59e0b' : '#fef08a';
  }
  if (currentThematic === 'produktivitas') {
    if (!stat || stat.id_statistik === null) return '#f1f5f9';
    const v = Number(stat.produktivitas_kg_ha);
    return v > 850 ? '#b30000' : v > 750 ? '#fc8d59' : v > 500 ? '#fdbb84' : '#fee8c8';
  }
  return '#f9fafb';
}

function renderPolygons() {
  if (polygonLayer) map.removeLayer(polygonLayer);
  if (!geoKabupaten) return;

  const isNeutralBase = ['admin', 'fasilitas', 'produksi', 'luas'].includes(currentThematic);
  polygonLayer = L.geoJSON(geoKabupaten, {
    style: feat => ({
      fillColor: getColorForTheme(feat.properties.kode),
      weight: 1.5, opacity: 1, color: '#374151',
      fillOpacity: isNeutralBase ? 0.18 : 0.82
    }),
    onEachFeature: (feat, layer) => {
      const kode = feat.properties.kode;
      const stat = dbStatistik.find(s => s.kode_kabupaten === kode);
      const mcda = dbMcda.find(m => m.kode_kabupaten === kode);
      const nama = stat ? stat.nama_kabupaten : feat.properties.kabupaten;
      const hrg = getKabPrice(nama);

      const prodTxt = stat && stat.id_statistik ? `${Number(stat.produksi_ton).toLocaleString('id-ID')} Ton` : 'Belum ada data';
      const luasTxt = stat && stat.id_statistik ? `${Number(stat.luas_areal_ha).toLocaleString('id-ID')} Ha` : 'Belum ada data';
      const prdkTxt = stat && stat.id_statistik ? `${stat.produktivitas_kg_ha} Kg/Ha` : '-';
      const hrgTxt = hrg ? `Rp ${hrg.toLocaleString('id-ID')} / Kg <span class="sim-tag">SIMULASI KAB</span>` : 'Belum ada data';
      const prioTxt = mcda && mcda.data_tersedia ? `${mcda.prioritas} (Skor ${mcda.skor_komposit} • Peringkat #${mcda.peringkat})` : 'Belum ada data';

      layer.bindPopup(`
        <div style="font-size:11.5px; min-width:250px;">
          <div style="font-weight:800; font-size:13.5px; color:#14532d; margin-bottom:4px;">${nama} (${currentYear})</div>
          <div><strong>Harga Produsen:</strong> ${hrgTxt}</div>
          <div><strong>Produksi:</strong> ${prodTxt}</div>
          <div><strong>Luas Areal:</strong> ${luasTxt}</div>
          <div><strong>Produktivitas:</strong> ${prdkTxt}</div>
          <div><strong>Prioritas MCDA:</strong> ${prioTxt}</div>
          <div style="font-size:10px; color:#475569; margin-top:4px;"><em>${mcda ? mcda.rekomendasi : ''}</em></div>
        </div>
      `);

      // Label permanen ala QGIS (Nama + Nilai sesuai tema aktif)
      const shortName = nama.replace('Kabupaten ', '');
      let lblHtml = shortName;
      if (currentThematic === 'harga' && hrg) {
        lblHtml = `${shortName}<br>Rp ${hrg.toLocaleString('id-ID')}`;
      } else if (currentThematic === 'prioritas' && mcda && mcda.data_tersedia) {
        lblHtml = `${shortName}<br>(${mcda.prioritas}: ${mcda.skor_komposit})`;
      } else if (currentThematic === 'produksi' && stat && stat.id_statistik) {
        lblHtml = `${shortName}<br>(${Number(stat.produksi_ton).toLocaleString('id-ID')} Ton)`;
      } else if (currentThematic === 'luas' && stat && stat.id_statistik) {
        lblHtml = `${shortName}<br>(${Number(stat.luas_areal_ha).toLocaleString('id-ID')} Ha)`;
      } else if (currentThematic === 'produktivitas' && stat && stat.id_statistik) {
        lblHtml = `${shortName}<br>(${stat.produktivitas_kg_ha} Kg/Ha)`;
      }
      layer.bindTooltip(lblHtml, { permanent: true, direction: 'center', className: 'qgis-label' });
    }
  }).addTo(map);

  updateMapHeader();
  updateLegend();
}

function renderCentroids() {
  if (centroidLayer) map.removeLayer(centroidLayer);
  if (!geoCentroid || !document.getElementById('toggle-centroid').checked) return;

  if (currentThematic !== 'produksi' && currentThematic !== 'luas') return;

  centroidLayer = L.geoJSON(geoCentroid, {
    pointToLayer: (feat, latlng) => {
      const kodeNorm = String(feat.properties.kode_kab || '').replace('.', '');
      const stat = dbStatistik.find(s => String(s.kode_kabupaten || '').replace('.', '') === kodeNorm);
      if (!stat || stat.id_statistik === null) return null;

      let r = 5, col = '#dc2626', border = '#7f1d1d';
      if (currentThematic === 'produksi') {
        const p = Number(stat.produksi_ton);
        r = p > 10000 ? 22 : p > 6000 ? 17 : p > 2000 ? 12 : p > 500 ? 8 : 5;
      } else {
        const l = Number(stat.luas_areal_ha);
        col = '#10b981'; border = '#064e3b';
        r = l > 15000 ? 22 : l > 7000 ? 17 : l > 2000 ? 12 : l > 500 ? 8 : 5;
      }
      return L.circleMarker(latlng, { radius: r, fillColor: col, color: border, weight: 1.5, fillOpacity: 0.72 });
    },
    onEachFeature: (feat, layer) => {
      const kodeNorm = String(feat.properties.kode_kab || '').replace('.', '');
      const stat = dbStatistik.find(s => String(s.kode_kabupaten || '').replace('.', '') === kodeNorm);
      if (stat && stat.id_statistik) {
        layer.bindPopup(`<strong>${stat.nama_kabupaten} (${currentYear})</strong><br>Produksi: ${Number(stat.produksi_ton).toLocaleString('id-ID')} Ton<br>Luas: ${Number(stat.luas_areal_ha).toLocaleString('id-ID')} Ha`);
      }
    }
  }).addTo(map);
}

function renderOverlays() {
  if (jalanLayer) map.removeLayer(jalanLayer);
  if (geoJalan && document.getElementById('toggle-jalan').checked) {
    jalanLayer = L.geoJSON(geoJalan, {
      style: f => ({
        color: f.properties.kategori_jalan === 'Jalan Tol' ? '#b91c1c' : '#ea580c',
        weight: f.properties.kategori_jalan === 'Jalan Tol' ? 2.4 : 1.3,
        opacity: 0.85
      })
    }).addTo(map);
  }

  if (fasilitasLayer) map.removeLayer(fasilitasLayer);
  if (document.getElementById('toggle-fasilitas').checked) {
    fasilitasLayer = L.layerGroup();
    dbFasilitas.forEach(f => {
      let col = '#7c3aed';
      if (f.kategori === 'UPH Pascapanen & Fermentasi') col = '#16a34a';
      if (f.kategori === 'Pengolahan & Ekspor') col = '#0284c7';
      if (f.kategori === 'Riset, Benih & Edukasi') col = '#f59e0b';
      if (f.kategori === 'Gudang & Logistik') col = '#ea580c';
      if (f.kategori === 'Rencana Kawasan Industri') col = '#dc2626';

      const m = L.circleMarker([Number(f.lat), Number(f.lon)], {
        radius: 6.2, fillColor: col, color: '#ffffff', weight: 1.5, fillOpacity: 0.95
      });
      m.bindPopup(`
        <div style="font-size:11.5px;">
          <strong style="color:#14532d;">${f.nama_fasilitas}</strong><br>
          Kategori: ${f.kategori}<br>
          Lokasi: ${f.kabupaten_kota}<br>
          Sumber: ${f.sumber_verifikasi}<br>
          <button onclick="deleteFasilitas(${f.id})" class="btn-del-sm" style="margin-top:5px;">Hapus Titik</button>
        </div>
      `);
      m.addTo(fasilitasLayer);
    });
    fasilitasLayer.addTo(map);
  }

  if (capitalsLayer) map.removeLayer(capitalsLayer);
  if (geoIbukota && document.getElementById('toggle-ibukota').checked) {
    capitalsLayer = L.geoJSON(geoIbukota, {
      pointToLayer: (f, ll) => L.circleMarker(ll, {
        radius: f.properties.jenis === 'Ibukota Provinsi' ? 6.5 : 4,
        fillColor: f.properties.jenis === 'Ibukota Provinsi' ? '#f59e0b' : '#ffffff',
        color: '#0f172a', weight: 1.5, fillOpacity: 1
      }),
      onEachFeature: (f, l) => l.bindPopup(`<strong>${f.properties.nama}</strong><br>${f.properties.jenis}`)
    }).addTo(map);
  }
}

function setThematic(theme) {
  currentThematic = theme;
  document.querySelectorAll('.theme-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('btn-theme-' + theme).classList.add('active');
  renderPolygons();
  renderCentroids();
}

function updateMapHeader() {
  const t = document.getElementById('overlayMapTitle');
  const s = document.getElementById('overlayMapSub');
  const m = document.getElementById('overlayMapMeta');

  const metaMap = {
    admin: ['P1. Peta Lokasi Studi (Administrasi Lampung)', 'Batas 15 Kabupaten/Kota, Ibukota Daerah, dan Jaringan Jalan Nasional.', ['Nominal', 'Simbol Tunggal', 'BIG 2024']],
    fasilitas: ['P2. Peta Persebaran Fasilitas Pascapanen Kakao', 'Sebaran titik fasilitas pengolahan dan pascapanen hasil digitasi mandiri.', ['Nominal', 'Unique Values', 'Digitasi 2026']],
    produksi: [`P3. Peta Distribusi Produksi Kakao (${currentYear})`, 'Simbol titik proporsional pada centroid kabupaten/kota.', ['Rasio Absolut', 'Proporsional', 'Satuan: Ton']],
    prioritas: [`P4. Peta Potensi Pengembangan Sentra Kakao (${currentYear})`, 'Hasil analisis MCDA bobot: Produksi 40%, Luas 35%, Produktivitas 25%.', ['Ordinal 3 Kelas', 'MCDA Manual', 'Skor Indeks']],
    harga: [`P5. Peta Dinamis Harga Produsen Kakao (${currentYear})`, 'Koroplet 5 kelas harga (estimasi spasial SIMULASI dari acuan Kementan RI).', ['Rasio Relatif', 'Manual 5 Kelas', 'Rp/Kg']],
    luas: [`P6. Peta Distribusi Luas Areal Perkebunan (${currentYear})`, 'Simbol titik proporsional luas areal perkebunan kakao rakyat.', ['Rasio Absolut', 'Proporsional', 'Satuan: Ha']],
    produktivitas: [`Peta Produktivitas Lahan Kakao (${currentYear})`, 'Efisiensi hasil biji kering per hektare perkebunan.', ['Rasio Relatif', 'Koroplet', 'Satuan: Kg/Ha']],
  };
  const info = metaMap[currentThematic] || metaMap.harga;
  t.innerText = info[0];
  s.innerText = info[1];
  m.innerHTML = info[2].map(tag => `<span class="meta-pill">${tag}</span>`).join('');
}

function updateLegend() {
  const c = document.getElementById('legend-container');
  if (currentThematic === 'harga') {
    c.innerHTML = `
      <div class="legend-title">Legenda Harga Produsen (${currentYear})</div>
      <div class="legend-item"><div class="legend-color" style="background:#581c87;"></div> &ge; Rp 30.000 / Kg (SIMULASI)</div>
      <div class="legend-item"><div class="legend-color" style="background:#991b1b;"></div> &gt; Rp 25.800 / Kg</div>
      <div class="legend-item"><div class="legend-color" style="background:#dc2626;"></div> Rp 25.500 – 25.800 / Kg</div>
      <div class="legend-item"><div class="legend-color" style="background:#ea580c;"></div> Rp 25.000 – 25.500 / Kg</div>
      <div class="legend-item"><div class="legend-color" style="background:#f59e0b;"></div> Rp 24.500 – 25.000 / Kg</div>
      <div class="legend-item"><div class="legend-color" style="background:#fef08a;"></div> &lt; Rp 24.500 / Kg</div>
    `;
  } else if (currentThematic === 'prioritas') {
    c.innerHTML = `
      <div class="legend-title">Legenda Prioritas MCDA (${currentYear})</div>
      <div class="legend-item"><div class="legend-color" style="background:#1b7837;"></div> Prioritas Tinggi (Skor &ge; 35)</div>
      <div class="legend-item"><div class="legend-color" style="background:#fdb863;"></div> Prioritas Sedang (Skor 20 – &lt;35)</div>
      <div class="legend-item"><div class="legend-color" style="background:#d9d9d9;"></div> Prioritas Rendah (Skor &lt; 20)</div>
    `;
  } else if (currentThematic === 'produksi') {
    c.innerHTML = `
      <div class="legend-title">Legenda Produksi (${currentYear} | Ton)</div>
      <div class="legend-item"><div class="legend-circle" style="width:16px;height:16px;background:rgba(220,38,38,0.7);"></div> &gt; 10.000 Ton</div>
      <div class="legend-item"><div class="legend-circle" style="width:12px;height:12px;background:rgba(220,38,38,0.7);"></div> 6.000 – 10.000 Ton</div>
      <div class="legend-item"><div class="legend-circle" style="width:9px;height:9px;background:rgba(220,38,38,0.7);"></div> 2.000 – 6.000 Ton</div>
      <div class="legend-item"><div class="legend-circle" style="width:6px;height:6px;background:rgba(220,38,38,0.7);"></div> &lt; 2.000 Ton</div>
    `;
  } else if (currentThematic === 'luas') {
    c.innerHTML = `
      <div class="legend-title">Legenda Luas Areal (${currentYear} | Ha)</div>
      <div class="legend-item"><div class="legend-circle" style="width:16px;height:16px;background:rgba(16,185,129,0.7);border-color:#064e3b;"></div> &gt; 15.000 Ha</div>
      <div class="legend-item"><div class="legend-circle" style="width:11px;height:11px;background:rgba(16,185,129,0.7);border-color:#064e3b;"></div> 2.000 – 15.000 Ha</div>
      <div class="legend-item"><div class="legend-circle" style="width:6px;height:6px;background:rgba(16,185,129,0.7);border-color:#064e3b;"></div> &lt; 2.000 Ha</div>
    `;
  } else if (currentThematic === 'fasilitas') {
    c.innerHTML = `
      <div class="legend-title">Legenda Fasilitas Pascapanen (P2)</div>
      <div class="legend-item"><div class="legend-color" style="background:#7c3aed;"></div> Industri Pengolahan Hilir</div>
      <div class="legend-item"><div class="legend-color" style="background:#0284c7;"></div> Pengolahan & Ekspor</div>
      <div class="legend-item"><div class="legend-color" style="background:#16a34a;"></div> UPH Pascapanen & Fermentasi</div>
      <div class="legend-item"><div class="legend-color" style="background:#f59e0b;"></div> Riset, Benih & Edukasi</div>
      <div class="legend-item"><div class="legend-color" style="background:#ea580c;"></div> Gudang & Logistik</div>
      <div class="legend-item"><div class="legend-color" style="background:#dc2626;"></div> Rencana Kawasan Industri</div>
    `;
  } else {
    c.innerHTML = `<div class="legend-title">Legenda Peta</div><div class="legend-item"><div class="legend-color" style="background:#f9fafb;"></div> Batas 15 Kabupaten/Kota Lampung</div>`;
  }
}

function togglePlayAnimation() {
  const btn = document.getElementById('play-btn');
  if (isPlaying) {
    clearInterval(playInterval);
    isPlaying = false;
    btn.innerHTML = '<i class="fa-solid fa-play"></i> Putar';
  } else {
    isPlaying = true;
    btn.innerHTML = '<i class="fa-solid fa-pause"></i> Stop';
    let idx = dbYears.findIndex(y => y.tahun === currentYear);
    playInterval = setInterval(async () => {
      idx = (idx + 1) % dbYears.length;
      await setYear(dbYears[idx].tahun);
    }, 2000);
  }
}

// MODALS & CRUD
function openStatistikModal() { document.getElementById('statistikModal').style.display = 'flex'; }
function closeStatistikModal() { document.getElementById('statistikModal').style.display = 'none'; }
function openFasilitasModal() { document.getElementById('fasilitasModal').style.display = 'flex'; }
function closeFasilitasModal() { document.getElementById('fasilitasModal').style.display = 'none'; }
function openDssModal() { document.getElementById('dssModal').style.display = 'flex'; }
function closeDssModal() { document.getElementById('dssModal').style.display = 'none'; }

function switchModalTab(tabId, btn) {
  document.querySelectorAll('.tab-pane').forEach(p => p.style.display = 'none');
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.getElementById(tabId).style.display = 'block';
  btn.classList.add('active');
}

async function submitStatistik(e) {
  e.preventDefault();
  try {
    const payload = {
      tahun: Number(document.getElementById('statTahun').value),
      id_kabupaten: Number(document.getElementById('statKabupaten').value),
      produksi_ton: Number(document.getElementById('statProduksi').value),
      luas_areal_ha: Number(document.getElementById('statLuas').value),
      produktivitas_kg_ha: Number(document.getElementById('statProduktivitas').value),
      sumber_data: document.getElementById('statSumber').value,
      status_data: document.getElementById('statStatus').value,
    };
    const res = await apiFetch('statistik', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
    });
    showToast(res.message);
    const yrRes = await apiFetch('tahun');
    dbYears = yrRes.data;
    currentYear = payload.tahun;
    renderYearButtons();
    await loadYearData(currentYear);
  } catch (err) {
    showToast(err.message, true);
  }
}

async function submitHarga(e) {
  e.preventDefault();
  try {
    const payload = {
      tahun: Number(document.getElementById('hargaTahun').value),
      harga: Number(document.getElementById('hargaNilai').value),
      sumber_data: document.getElementById('hargaSumber').value,
      status_data: document.getElementById('hargaStatus').value,
    };
    const res = await apiFetch('harga', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
    });
    showToast(res.message);
    const hrgRes = await apiFetch('harga');
    dbHarga = hrgRes.data;
    priceChart.data.labels = dbHarga.map(h => h.status_data === 'SIMULASI' ? `${h.tahun}*` : `${h.tahun}`);
    priceChart.data.datasets[0].data = dbHarga.map(h => h.harga);
    priceChart.data.datasets[1].data = dbHarga.map(h => h.harga_nasional);
    priceChart.update();
    updatePriceBox();
    renderPolygons();
  } catch (err) {
    showToast(err.message, true);
  }
}

async function deleteStatistik(id) {
  if (!confirm('Hapus data statistik ini dari database?')) return;
  try {
    const res = await apiFetch(`statistik&id=${id}`, { method: 'DELETE' });
    showToast(res.message);
    const yrRes = await apiFetch('tahun');
    dbYears = yrRes.data;
    renderYearButtons();
    await loadYearData(currentYear);
  } catch (err) {
    showToast(err.message, true);
  }
}

async function submitFasilitas(e) {
  e.preventDefault();
  try {
    const payload = {
      nama_fasilitas: document.getElementById('fasNama').value,
      kategori: document.getElementById('fasKategori').value,
      kabupaten_kota: document.getElementById('fasKabupaten').value,
      lon: Number(document.getElementById('fasLon').value),
      lat: Number(document.getElementById('fasLat').value),
      sumber_verifikasi: document.getElementById('fasSumber').value,
    };
    const res = await apiFetch('fasilitas', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
    });
    showToast(res.message);
    closeFasilitasModal();
    await loadFasilitas();
  } catch (err) {
    showToast(err.message, true);
  }
}

async function deleteFasilitas(id) {
  if (!confirm('Yakin ingin menghapus titik fasilitas ini dari database?')) return;
  try {
    const res = await apiFetch(`fasilitas&id=${id}`, { method: 'DELETE' });
    showToast(res.message);
    await loadFasilitas();
  } catch (err) {
    showToast(err.message, true);
  }
}

function renderStatistikTable() {
  const rows = dbStatistik.filter(r => r.id_statistik !== null).map(r => `
    <tr>
      <td>${r.nama_kabupaten}</td>
      <td>${r.produksi_ton}</td>
      <td>${r.luas_areal_ha}</td>
      <td>${r.produktivitas_kg_ha}</td>
      <td><span class="sim-tag">${r.status_data}</span></td>
      <td><button class="btn-del-sm" onclick="deleteStatistik(${r.id_statistik})">Hapus</button></td>
    </tr>
  `).join('');
  document.getElementById('statistikTableContainer').innerHTML = `
    <table class="data-table">
      <thead><tr><th>Kabupaten/Kota</th><th>Prod (Ton)</th><th>Luas (Ha)</th><th>Hasil</th><th>Status</th><th>Aksi</th></tr></thead>
      <tbody>${rows || '<tr><td colspan="6">Belum ada data pada tahun ini.</td></tr>'}</tbody>
    </table>
  `;
}

function renderMcdaTable() {
  const rows = dbMcda.map(m => `
    <tr>
      <td>${m.peringkat ?? '-'}</td>
      <td>${m.nama_kabupaten}</td>
      <td>${m.skor_komposit ?? '-'}</td>
      <td><strong>${m.prioritas}</strong></td>
      <td>${m.rekomendasi}</td>
    </tr>
  `).join('');
  document.getElementById('mcdaTableContainer').innerHTML = `
    <table class="data-table">
      <thead><tr><th>Rank</th><th>Kabupaten/Kota</th><th>Skor</th><th>Prioritas</th><th>Rekomendasi DSS</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
  `;
}

window.onload = bootstrap;
