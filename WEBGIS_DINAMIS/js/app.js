const priceSeries = {
  2019: { lampung: 19603, nasional: 20215, growth: "Basis 2019" },
  2020: { lampung: 19740, nasional: 20447, growth: "+0,70%" },
  2021: { lampung: 21558, nasional: 20967, growth: "+9,21%" },
  2022: { lampung: 21917, nasional: 21249, growth: "+1,67%" },
  2023: { lampung: 25284, nasional: 23670, growth: "+15,36%" }
};

let currentYear = 2023;
let currentThematic = 'harga';
let isPlaying = false;
let playInterval = null;
let has2024 = false;

const map = L.map('map', {
  center: [-5.02, 105.15],
  zoom: 8.6,
  zoomSnap: 0.2
});

const osmBasemap = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '&copy; OpenStreetMap contributors &copy; BIG &copy; Disbun Lampung &copy; Kementan RI'
}).addTo(map);

const esriSatelit = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
  maxZoom: 19,
  attribution: 'Tiles &copy; Esri'
});

L.control.layers({
  'OpenStreetMap (Default)': osmBasemap,
  'Citra Satelit (Esri)': esriSatelit
}, null, { position: 'topleft' }).addTo(map);

let polygonLayer = null;
let centroidLayer = null;
let fasilitasLayer = null;
let jalanLayer = null;
let capitalsLayer = null;
let priceChart = null;

function initPriceChart() {
  const ctx = document.getElementById('chartPrice').getContext('2d');
  const years = ['2019', '2020', '2021', '2022', '2023'];
  const lpgData = [19603, 19740, 21558, 21917, 25284];
  const nasData = [20215, 20447, 20967, 21249, 23670];

  priceChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: years,
      datasets: [
        {
          label: 'Lampung (Rp/Kg)',
          data: lpgData,
          borderColor: '#16a34a',
          backgroundColor: 'rgba(22, 163, 74, 0.15)',
          borderWidth: 2.3,
          tension: 0.25,
          fill: true,
          pointRadius: 4.5,
          pointBackgroundColor: '#166534'
        },
        {
          label: 'Nasional (Rp/Kg)',
          data: nasData,
          borderColor: '#94a3b8',
          borderDash: [4, 4],
          borderWidth: 1.5,
          pointRadius: 2.5,
          tension: 0.25,
          fill: false
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'top', labels: { boxWidth: 10, font: { size: 9 } } },
        tooltip: {
          callbacks: {
            label: function (ctx) {
              return ctx.dataset.label + ': Rp ' + ctx.raw.toLocaleString('id-ID') + '/Kg';
            }
          }
        }
      },
      scales: {
        y: { ticks: { font: { size: 8.5 }, callback: v => (v / 1000) + 'k' }, grid: { color: '#f1f5f9' } },
        x: { ticks: { font: { size: 8.5, weight: 'bold' } }, grid: { display: false } }
      }
    }
  });
}

function updatePriceBox() {
  const p = priceSeries[currentYear];
  if (p) {
    const yrText = currentYear === 2024 ? '2024 (SIMULASI)' : currentYear;
    document.getElementById('price-display').innerText = 'Rp ' + p.lampung.toLocaleString('id-ID') + ' / Kg';
    document.getElementById('price-sub-label').innerText = 'Acuan Provinsi Lampung ' + yrText + ' (Tabel 2.35 Hal 51/78)';
    document.getElementById('price-growth-display').innerText = p.growth + ' YoY';
    const simBadge = document.getElementById('price-sim-badge');
    simBadge.innerText = currentYear === 2024 ? 'SIMULASI 2024' : 'Acuan Kementan + Simulasi Kab';
  }
}

function getThematicColor(props, theme, yr) {
  if (theme === 'admin') return '#f8fafc';
  if (theme === 'prioritas') {
    const prio = props.prioritas_singkat || 'Rendah';
    if (prio === 'Tinggi') return '#1b7837';
    if (prio === 'Sedang') return '#fdb863';
    return '#e2e8f0';
  }
  if (theme === 'harga') {
    const hrg = props['harga_' + yr] || props.harga_2023 || 25000;
    return hrg >= 30000 ? '#581c87' :
      hrg >= 27000 ? '#991b1b' :
        hrg >= 24000 ? '#dc2626' :
          hrg >= 22000 ? '#ea580c' :
            hrg >= 20000 ? '#f59e0b' : '#fef08a';
  }
  if (theme === 'produksi') {
    const val = props['prod_' + yr] || props.produksi_ton;
    return val > 10000 ? '#006d2c' :
      val > 5000 ? '#31a354' :
        val > 2000 ? '#74c476' :
          val > 500 ? '#bae4b3' : '#edf8e9';
  }
  if (theme === 'luas') {
    const val = props['luas_' + yr] || props.luas_ha;
    return val > 15000 ? '#005a32' :
      val > 7000 ? '#238443' :
        val > 2000 ? '#78c679' :
          val > 500 ? '#c2e699' : '#ffffcc';
  }
  if (theme === 'produktivitas') {
    const val = props['prdk_' + yr] || props.produktivitas_kg_ha;
    return val > 850 ? '#b30000' :
      val > 750 ? '#fc8d59' :
        val > 500 ? '#fdbb84' : '#fee8c8';
  }
  return '#3b82f6';
}

function renderPolygons() {
  if (polygonLayer) map.removeLayer(polygonLayer);

  polygonLayer = L.geoJSON(potensiData, {
    style: feat => ({
      fillColor: getThematicColor(feat.properties, currentThematic, currentYear),
      weight: 1.5, opacity: 1, color: '#1e293b', fillOpacity: 0.82
    }),
    onEachFeature: function (feat, layer) {
      const p = feat.properties;
      const hrgVal = p['harga_' + currentYear] || p.harga_2023 || 25000;
      const prodVal = (p['prod_' + currentYear] || p.produksi_ton || 0).toLocaleString('id-ID');
      const luasVal = (p['luas_' + currentYear] || p.luas_ha || 0).toLocaleString('id-ID');
      const prdkVal = (p['prdk_' + currentYear] || p.produktivitas_kg_ha || 0);
      const yrLabel = currentYear === 2024 ? '2024 (SIMULASI)' : currentYear;

      const provPriceActive = priceSeries[currentYear] ? priceSeries[currentYear].lampung : 25284;
      const diff = hrgVal - provPriceActive;
      const diffSign = diff >= 0 ? '+' : '';

      const popupContent = `
        <div class="popup-card">
          <div class="popup-header">
            <h3>${p.kabupaten}</h3>
            <div style="font-size:10px; color:#bbf7d0;">Ibukota: ${p.ibukota} • Periode ${yrLabel}</div>
          </div>
          <div class="popup-body">
            <div class="popup-price-highlight">
              <div>
                <div style="font-size:9px; font-weight:700; color:#065f46; text-transform:uppercase;">Harga Kab/Kota <span class="sim-tag">SIMULASI</span></div>
                <div class="popup-price-val">Rp ${hrgVal.toLocaleString('id-ID')} / Kg</div>
              </div>
              <div style="text-align:right;">
                <span style="font-size:10px; font-weight:800; color:${diff >= 0 ? '#15803d' : '#b91c1c'};">${diffSign}Rp ${diff.toLocaleString('id-ID')}</span>
                <div style="font-size:8.5px; color:#64748b;">vs Prov (Rp ${provPriceActive.toLocaleString('id-ID')})</div>
              </div>
            </div>
            <div class="popup-row"><span class="k">Produksi (${yrLabel})</span><span class="v">${prodVal} Ton</span></div>
            <div class="popup-row"><span class="k">Luas Areal (${yrLabel})</span><span class="v">${luasVal} Ha</span></div>
            <div class="popup-row"><span class="k">Produktivitas Lahan</span><span class="v">${prdkVal} Kg/Ha</span></div>
            <div class="popup-row"><span class="k">Prioritas MCDA</span><span class="v" style="color:#166534;">${p.prioritas_singkat} (Skor: ${p.skor_komposit})</span></div>
            <div style="background:#f8fafc; border-left:3px solid #166534; padding:6px 8px; font-size:9.5px; margin-top:7px; color:#334155;">
              <strong>Rekomendasi DSS:</strong> ${p.rekomendasi_program || p.rekomendasi}
            </div>
          </div>
        </div>
      `;
      layer.bindPopup(popupContent, { maxWidth: 335 });
      layer.on('click', function (e) {
        if (isPickMapMode || isBufferPickMode) {
          L.DomEvent.stopPropagation(e);
          layer.closePopup();
          handleMapPickClick(e.latlng, p.kabupaten || '');
        }
      });
    }
  }).addTo(map);

  updateLegend();
  updateMapHeader();
}

function renderCentroids() {
  if (centroidLayer) map.removeLayer(centroidLayer);
  if (!document.getElementById('toggle-centroid').checked) return;

  centroidLayer = L.geoJSON(centroidData, {
    pointToLayer: function (feat, latlng) {
      const p = feat.properties;
      let radius = 6, color = '#dc2626';
      if (currentThematic === 'harga') {
        const hrg = p['harga_' + currentYear] || p.harga_2023 || 25000;
        radius = hrg >= 30000 ? 12 : (hrg >= 25000 ? 9 : (hrg >= 22000 ? 7 : 5));
        color = hrg >= 30000 ? '#581c87' : (hrg >= 25000 ? '#dc2626' : '#ea580c');
      } else if (currentThematic === 'luas') {
        const val = p['luas_' + currentYear] || p.luas_areal_2023_ha;
        color = '#059669';
        radius = val > 15000 ? 16 : (val > 7000 ? 12 : (val > 2000 ? 8 : 5));
      } else {
        const val = p['prod_' + currentYear] || p.produksi_2023_ton;
        radius = val > 10000 ? 16 : (val > 6000 ? 12 : (val > 2000 ? 8 : 5));
      }
      return L.circleMarker(latlng, {
        radius: radius, fillColor: color, color: '#ffffff', weight: 1.5, opacity: 1, fillOpacity: 0.85
      });
    },
    onEachFeature: function (feat, layer) {
      const p = feat.properties;
      const yrLabel = currentYear === 2024 ? '2024 (SIMULASI)' : currentYear;
      const hrg = (p['harga_' + currentYear] || p.harga_2023 || 25000).toLocaleString('id-ID');
      layer.bindPopup(`
        <strong>${p.kabupaten_kota}</strong> (${yrLabel})<br>
        <span style="color:#047857; font-weight:800;">Harga (SIMULASI Kab): Rp ${hrg}/Kg</span><br>
        Produksi: ${(p['prod_' + currentYear] || p.produksi_2023_ton).toLocaleString('id-ID')} Ton<br>
        Luas Areal: ${(p['luas_' + currentYear] || p.luas_areal_2023_ha).toLocaleString('id-ID')} Ha
      `);
    }
  }).addTo(map);
}

function renderOverlays() {
  if (jalanLayer) map.removeLayer(jalanLayer);
  if (document.getElementById('toggle-jalan').checked) {
    jalanLayer = L.geoJSON(jalanData, {
      style: feat => ({
        color: feat.properties.kategori_jalan === 'Jalan Tol' ? '#b91c1c' : '#ea580c',
        weight: feat.properties.kategori_jalan === 'Jalan Tol' ? 2.5 : 1.3,
        opacity: 0.85
      }),
      onEachFeature: (feat, layer) => layer.bindPopup(`<strong>${feat.properties.nama_ruas || 'Jaringan Jalan'}</strong><br>Kategori: ${feat.properties.kategori_jalan}`)
    }).addTo(map);
  }

  if (fasilitasLayer) map.removeLayer(fasilitasLayer);
  if (document.getElementById('toggle-fasilitas').checked) {
    fasilitasLayer = L.geoJSON(fasilitasData, {
      pointToLayer: function (feat, latlng) {
        const kat = feat.properties.kategori;
        let col = '#7c3aed';
        if (kat === 'UPH Pascapanen & Fermentasi') col = '#16a34a';
        if (kat === 'Pengolahan & Ekspor') col = '#0284c7';
        if (kat === 'Riset, Benih & Edukasi') col = '#f59e0b';
        if (kat === 'Gudang & Logistik') col = '#ea580c';
        if (kat === 'Rencana Kawasan Industri') col = '#dc2626';
        return L.circleMarker(latlng, {
          radius: 6.2, fillColor: col, color: '#ffffff', weight: 1.5, opacity: 1, fillOpacity: 0.95
        });
      },
      onEachFeature: function (feat, layer) {
        const p = feat.properties;
        layer.bindPopup(`
          <div style="font-size:11.5px; min-width:210px;">
            <div style="font-weight:800; color:#14532d; font-size:12.5px; margin-bottom:4px;">${p.nama_fasilitas}</div>
            <div><strong>Kategori:</strong> ${p.kategori}</div>
            <div><strong>Lokasi:</strong> ${p.kabupaten_kota}${p.kecamatan ? ' (' + p.kecamatan + ')' : ''}</div>
            <div><strong>Status:</strong> ${p.status_operasional || '-'}</div>
            ${p.alamat_lokasi ? `<div><strong>Alamat:</strong> ${p.alamat_lokasi}</div>` : ''}
            <div style="font-size:10px; color:#64748b; margin-top:4px;">${p.keterangan_fungsi || ''}</div>
            <div style="display:flex; gap:6px; margin-top:8px; border-top:1px solid #e2e8f0; padding-top:6px;">
              <button onclick="runBufferAt(${feat.geometry.coordinates[1]}, ${feat.geometry.coordinates[0]}, '${(p.nama_fasilitas || '').replace(/'/g, "\\'")}')" style="flex:1; background:#16a34a; color:#fff; border:none; border-radius:4px; padding:4px 6px; font-size:10.5px; font-weight:700; cursor:pointer;">
                <i class="fa-solid fa-bullseye"></i> Buffer
              </button>
              <button onclick="openEditFasilitasModal(${p.id})" style="flex:1; background:#0284c7; color:#fff; border:none; border-radius:4px; padding:4px 6px; font-size:10.5px; font-weight:700; cursor:pointer;">
                <i class="fa-solid fa-pen"></i> Edit
              </button>
              <button onclick="deleteFasilitas(${p.id})" style="flex:1; background:#dc2626; color:#fff; border:none; border-radius:4px; padding:4px 6px; font-size:10.5px; font-weight:700; cursor:pointer;">
                <i class="fa-solid fa-trash"></i> Hapus
              </button>
            </div>
          </div>
        `);
      }
    }).addTo(map);
  }

  if (capitalsLayer) map.removeLayer(capitalsLayer);
  if (document.getElementById('toggle-ibukota').checked) {
    capitalsLayer = L.geoJSON(capitalsData, {
      pointToLayer: (feat, latlng) => L.circleMarker(latlng, {
        radius: feat.properties.jenis === 'Ibukota Provinsi' ? 6.5 : 4,
        fillColor: feat.properties.jenis === 'Ibukota Provinsi' ? '#f59e0b' : '#ffffff',
        color: '#0f172a', weight: 1.5, fillOpacity: 1
      }),
      onEachFeature: (feat, layer) => layer.bindPopup(`<strong>${feat.properties.nama}</strong><br>${feat.properties.jenis}`)
    }).addTo(map);
  }
}

function updateStats() {
  let totalProd = 0, totalLuas = 0, topSentra = '', maxProd = -1;
  potensiData.features.forEach(f => {
    const p = f.properties;
    const prod = p['prod_' + currentYear] || p.produksi_ton || 0;
    const luas = p['luas_' + currentYear] || p.luas_ha || 0;
    totalProd += prod; totalLuas += luas;
    if (prod > maxProd) { maxProd = prod; topSentra = p.kabupaten; }
  });
  const avgPrdk = totalLuas > 0 ? Math.round((totalProd * 1000) / totalLuas) : 596;
  const sharePct = totalProd > 0 ? ((maxProd / totalProd) * 100).toFixed(1) : 46.9;

  document.getElementById('stat-prod').innerHTML = totalProd.toLocaleString('id-ID') + ' <span style="font-size:10px;">Ton</span>';
  document.getElementById('stat-luas').innerHTML = totalLuas.toLocaleString('id-ID') + ' <span style="font-size:10px;">Ha</span>';
  document.getElementById('stat-prdk').innerHTML = avgPrdk + ' <span style="font-size:10px;">Kg/Ha</span>';
  document.getElementById('stat-sentra').innerText = topSentra.replace('Kabupaten ', '');
  document.getElementById('stat-sentra-sub').innerText = maxProd.toLocaleString('id-ID') + ' Ton (' + sharePct + '%)';
  document.getElementById('stat-prod-sub').innerHTML = currentYear === 2024 ? '<span class="sim-tag">SIMULASI 2024</span>' : 'Disbun Prov. Lampung';
}

function updateMapHeader() {
  const t = document.getElementById('overlayMapTitle');
  const s = document.getElementById('overlayMapSub');
  const yrText = currentYear === 2024 ? '2024 (SIMULASI)' : currentYear;

  if (currentThematic === 'harga') {
    t.innerHTML = `<i class="fa-solid fa-sack-dollar"></i> P5. Dinamika Harga Kakao (${yrText}) <span class="sim-tag">SIMULASI KAB</span>`;
    s.innerHTML = `Klasifikasi Manual 5 Kelas (Rp/Kg). Acuan Provinsi Kementan Hal 51/78: Rp ${(priceSeries[currentYear] ? priceSeries[currentYear].lampung : 25284).toLocaleString('id-ID')}/Kg.`;
  } else if (currentThematic === 'produksi') {
    t.innerHTML = `<i class="fa-solid fa-cubes"></i> P3. Distribusi Produksi Kakao (${yrText})`;
    s.innerHTML = 'Simbol Titik Proporsional Centroid (Satuan: Ton Biji Kering). Sentra Utama: Kab. Pesawaran.';
  } else if (currentThematic === 'luas') {
    t.innerHTML = `<i class="fa-solid fa-tree"></i> P6. Distribusi Luas Areal Kakao (${yrText})`;
    s.innerHTML = 'Simbol Titik Proporsional Centroid (Satuan: Hektare). Sumber: Disbun Prov. Lampung.';
  } else if (currentThematic === 'produktivitas') {
    t.innerHTML = `<i class="fa-solid fa-bolt"></i> Produktivitas Tanaman Kakao (${yrText})`;
    s.innerHTML = 'Koroplet Rasio Relatif (Satuan: Kg/Ha). Efisiensi hasil per hektare kebun.';
  } else if (currentThematic === 'prioritas') {
    t.innerHTML = '<i class="fa-solid fa-award"></i> P4. Tingkat Potensi Pengembangan Sentra (MCDA)';
    s.innerHTML = 'Metode Manual 3 Kelas Skor Berbobot: Produksi 40%, Luas Areal 35%, Produktivitas 25%.';
  } else {
    t.innerHTML = '<i class="fa-solid fa-map"></i> P1. Peta Administrasi Kabupaten/Kota Lampung';
    s.innerHTML = 'Simbol Tunggal Nominal 15 Kabupaten/Kota, Pusat Pemerintahan, & Jaringan Jalan (BIG).';
  }
}

function updateLegend() {
  const c = document.getElementById('legend-container');
  const yrText = currentYear === 2024 ? '2024 (SIMULASI)' : currentYear;
  let html = '';

  if (currentThematic === 'harga') {
    html = `
      <div class="legend-title"><i class="fa-solid fa-sack-dollar"></i> Legenda Harga Produsen (${yrText})</div>
      <div class="legend-item"><div class="legend-color" style="background:#581c87;"></div> &ge; Rp 30.000 / Kg (Rekor 2024 SIMULASI)</div>
      <div class="legend-item"><div class="legend-color" style="background:#991b1b;"></div> Rp 27.000 – 30.000 / Kg (Sangat Tinggi)</div>
      <div class="legend-item"><div class="legend-color" style="background:#dc2626;"></div> Rp 24.000 – 27.000 / Kg (Tinggi / 2023)</div>
      <div class="legend-item"><div class="legend-color" style="background:#ea580c;"></div> Rp 22.000 – 24.000 / Kg (Cukup Tinggi / 2022)</div>
      <div class="legend-item"><div class="legend-color" style="background:#f59e0b;"></div> Rp 20.000 – 22.000 / Kg (Sedang / 2021)</div>
      <div class="legend-item"><div class="legend-color" style="background:#fef08a;"></div> &lt; Rp 20.000 / Kg (Baseline / 2019–2020)</div>
      <div style="font-size:9px; color:#92400e; margin-top:4px;">*Variasi per kabupaten adalah SIMULASI spasial dr acuan prov.</div>
    `;
  } else if (currentThematic === 'produksi') {
    html = `
      <div class="legend-title"><i class="fa-solid fa-cubes"></i> Legenda Produksi (${yrText} | Ton)</div>
      <div class="legend-item"><div class="legend-color" style="background:#006d2c;"></div> &gt; 10.000 Ton (Sangat Tinggi)</div>
      <div class="legend-item"><div class="legend-color" style="background:#31a354;"></div> 5.000 – 10.000 Ton (Tinggi)</div>
      <div class="legend-item"><div class="legend-color" style="background:#74c476;"></div> 2.000 – 5.000 Ton (Sedang)</div>
      <div class="legend-item"><div class="legend-color" style="background:#bae4b3;"></div> 500 – 2.000 Ton (Rendah)</div>
      <div class="legend-item"><div class="legend-color" style="background:#edf8e9;"></div> &lt; 500 Ton (Non-Sentra)</div>
    `;
  } else if (currentThematic === 'luas') {
    html = `
      <div class="legend-title"><i class="fa-solid fa-tree"></i> Legenda Luas Areal (${yrText} | Ha)</div>
      <div class="legend-item"><div class="legend-color" style="background:#005a32;"></div> &gt; 15.000 Ha (Sangat Luas)</div>
      <div class="legend-item"><div class="legend-color" style="background:#238443;"></div> 7.000 – 15.000 Ha (Luas)</div>
      <div class="legend-item"><div class="legend-color" style="background:#78c679;"></div> 2.000 – 7.000 Ha (Sedang)</div>
      <div class="legend-item"><div class="legend-color" style="background:#c2e699;"></div> 500 – 2.000 Ha (Terbatas)</div>
      <div class="legend-item"><div class="legend-color" style="background:#ffffcc;"></div> &lt; 500 Ha (Sangat Kecil)</div>
    `;
  } else if (currentThematic === 'produktivitas') {
    html = `
      <div class="legend-title"><i class="fa-solid fa-bolt"></i> Legenda Produktivitas (${yrText} | Kg/Ha)</div>
      <div class="legend-item"><div class="legend-color" style="background:#b30000;"></div> &gt; 850 Kg/Ha (Tinggi)</div>
      <div class="legend-item"><div class="legend-color" style="background:#fc8d59;"></div> 750 – 850 Kg/Ha (Cukup Tinggi)</div>
      <div class="legend-item"><div class="legend-color" style="background:#fdbb84;"></div> 500 – 750 Kg/Ha (Sedang)</div>
      <div class="legend-item"><div class="legend-color" style="background:#fee8c8;"></div> &lt; 500 Kg/Ha (Rendah)</div>
    `;
  } else if (currentThematic === 'prioritas') {
    html = `
      <div class="legend-title"><i class="fa-solid fa-award"></i> Legenda Prioritas MCDA (Ordinal)</div>
      <div class="legend-item"><div class="legend-color" style="background:#1b7837;"></div> Prioritas Tinggi (Skor &ge; 35)</div>
      <div class="legend-item"><div class="legend-color" style="background:#fdb863;"></div> Prioritas Sedang (Skor 20 – &lt;35)</div>
      <div class="legend-item"><div class="legend-color" style="background:#e2e8f0;"></div> Prioritas Rendah (Skor &lt; 20)</div>
    `;
  } else {
    html = `
      <div class="legend-title"><i class="fa-solid fa-map"></i> Legenda Administrasi (Nominal)</div>
      <div class="legend-item"><div class="legend-color" style="background:#f8fafc;"></div> 15 Kabupaten / Kota Provinsi Lampung</div>
    `;
  }
  c.innerHTML = html;
}

function setYear(yr) {
  currentYear = yr;
  const badge = document.getElementById('active-year-badge');
  badge.innerText = yr === 2024 ? '2024 (SIMULASI)' : 'Tahun ' + yr;
  badge.style.background = yr === 2024 ? '#7c2d12' : '#166534';

  document.querySelectorAll('.year-btn').forEach(b => {
    const bYr = parseInt(b.innerText);
    b.classList.remove('active', 'is-2024');
    if (bYr === yr) {
      b.classList.add('active');
      if (yr === 2024) b.classList.add('is-2024');
    }
  });

  updatePriceBox();
  updateStats();
  renderPolygons();
  renderCentroids();
}

function setThematic(theme) {
  currentThematic = theme;
  document.querySelectorAll('.theme-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('btn-theme-' + theme).classList.add('active');
  renderPolygons();
  renderCentroids();
}

function toggleOverlay(type) {
  if (type === 'centroid') renderCentroids();
  else renderOverlays();
}

function togglePlayAnimation() {
  const btn = document.getElementById('play-btn');
  if (isPlaying) {
    clearInterval(playInterval);
    isPlaying = false;
    btn.innerHTML = '<i class="fa-solid fa-play"></i> Putar Runtun Waktu';
    btn.style.background = '#0284c7';
  } else {
    isPlaying = true;
    btn.innerHTML = '<i class="fa-solid fa-pause"></i> Hentikan Animasi';
    btn.style.background = '#dc2626';
    let years = has2024 ? [2019, 2020, 2021, 2022, 2023, 2024] : [2019, 2020, 2021, 2022, 2023];
    let idx = years.indexOf(currentYear);
    if (idx === -1) idx = 0;
    playInterval = setInterval(() => {
      idx = (idx + 1) % years.length;
      setYear(years[idx]);
    }, 1800);
  }
}

function openDemoModal() { document.getElementById('demoModal').style.display = 'flex'; }
function closeDemoModal() { document.getElementById('demoModal').style.display = 'none'; }
function openDssModal() { document.getElementById('dssModal').style.display = 'flex'; }
function closeDssModal() { document.getElementById('dssModal').style.display = 'none'; }

function showToast(title, subtitle) {
  const toast = document.getElementById('toastMsg');
  toast.innerHTML = `<div style="font-size:13px; font-weight:800; margin-bottom:2px;"><i class="fa-solid fa-circle-check"></i> ${title}</div><div style="font-size:11px; opacity:0.95;">${subtitle}</div>`;
  toast.style.display = 'block';
  setTimeout(() => { toast.style.display = 'none'; }, 5000);
}

let isPickMapMode = false;
let isBufferPickMode = false;
let spatialBufferLayer = null;

function updatePolygonPickOpacity(picking) {
  const container = map.getContainer();
  if (container) {
    container.classList.toggle('map-picking-mode', picking);
  }
  if (picking) {
    map.closePopup();
  }
  if (!polygonLayer) return;
  polygonLayer.setStyle({ fillOpacity: picking ? 0.2 : 0.82 });
}

function togglePickMapMode() {
  if (isBufferPickMode) toggleBufferMode();
  isPickMapMode = !isPickMapMode;
  const btn = document.getElementById('btn-pick-map');
  const hint = document.getElementById('pick-map-hint');
  updatePolygonPickOpacity(isPickMapMode);
  if (isPickMapMode) {
    btn.style.background = '#d97706';
    btn.style.color = '#fff';
    hint.style.display = 'block';
    map.getContainer().style.cursor = 'crosshair';
  } else {
    btn.style.background = '#f1f5f9';
    btn.style.color = '#334155';
    hint.style.display = 'none';
    map.getContainer().style.cursor = '';
  }
}

function toggleBufferMode() {
  if (isPickMapMode) togglePickMapMode();
  isBufferPickMode = !isBufferPickMode;
  const btn = document.getElementById('btn-buffer-pick');
  updatePolygonPickOpacity(isBufferPickMode);
  if (isBufferPickMode) {
    btn.style.background = '#d97706';
    btn.innerHTML = '<i class="fa-solid fa-hand-pointer"></i> Klik Peta...';
    map.getContainer().style.cursor = 'crosshair';
  } else {
    btn.style.background = '#0284c7';
    btn.innerHTML = '<i class="fa-solid fa-bullseye"></i> Pilih Titik Buffer';
    map.getContainer().style.cursor = '';
  }
}

function clearSpatialAnalysis() {
  if (spatialBufferLayer) {
    map.removeLayer(spatialBufferLayer);
    spatialBufferLayer = null;
  }
  const box = document.getElementById('spatial-result-box');
  if (box) {
    box.style.display = 'none';
    box.innerHTML = '';
  }
}

function runBufferAt(lat, lon, label = 'Titik Terpilih') {
  const radiusKm = parseFloat(document.getElementById('buffer-radius-km').value) || 25;
  const centerPt = turf.point([lon, lat]);
  const buffered = turf.buffer(centerPt, radiusKm, { units: 'kilometers' });

  if (spatialBufferLayer) map.removeLayer(spatialBufferLayer);
  spatialBufferLayer = L.geoJSON(buffered, {
    style: {
      color: '#0284c7',
      weight: 2,
      dashArray: '6,4',
      fillColor: '#38bdf8',
      fillOpacity: 0.22
    }
  }).addTo(map);
  map.fitBounds(spatialBufferLayer.getBounds(), { padding: [30, 30] });

  const insideFacilities = (fasilitasData.features || []).filter(f =>
    turf.booleanPointInPolygon(f, buffered)
  );
  const touchedKabs = (potensiData.features || []).filter(k =>
    turf.booleanIntersects(k, buffered)
  ).map(k => k.properties.kabupaten);

  const box = document.getElementById('spatial-result-box');
  box.style.display = 'block';
  box.innerHTML = `
    <div style="font-weight:800; color:#0369a1; margin-bottom:4px;">
      <i class="fa-solid fa-bullseye"></i> Hasil Buffer ${radiusKm} km (${label})
    </div>
    <div>• <strong>Fasilitas dalam radius:</strong> ${insideFacilities.length} titik</div>
    <div>• <strong>Wilayah terjangkau (${touchedKabs.length}):</strong> ${touchedKabs.join(', ') || '-'}</div>
    ${insideFacilities.length > 0 ? `<div style="margin-top:4px; color:#475569;"><strong>Daftar Fasilitas:</strong><br>${insideFacilities.map(f => '- ' + f.properties.nama_fasilitas).join('<br>')}</div>` : ''}
  `;
}

function runPointInPolygonAnalysis() {
  const box = document.getElementById('spatial-result-box');
  const rows = (potensiData.features || []).map(kab => {
    const ptsWithin = turf.pointsWithinPolygon(fasilitasData, kab);
    return {
      kabupaten: kab.properties.kabupaten,
      count: ptsWithin.features.length,
      prod: kab.properties['prod_' + currentYear] || kab.properties.produksi_ton || 0
    };
  }).sort((a, b) => b.count - a.count);

  const totalPts = rows.reduce((acc, r) => acc + r.count, 0);
  box.style.display = 'block';
  box.innerHTML = `
    <div style="font-weight:800; color:#166534; margin-bottom:5px;">
      <i class="fa-solid fa-calculator"></i> Hitungan Fasilitas per Kabupaten (${totalPts} Titik)
    </div>
    ${rows.map(r => `
      <div style="display:flex; justify-content:space-between; border-bottom:1px solid #f1f5f9; padding:2px 0;">
        <span>${r.kabupaten}</span>
        <strong>${r.count} titik <span style="color:#64748b; font-weight:normal;">(${r.prod.toLocaleString('id-ID')} T)</span></strong>
      </div>
    `).join('')}
  `;
}

function findKabupatenAtLatLng(latlng) {
  if (typeof turf === 'undefined' || !potensiData || !potensiData.features) return '';
  const pt = turf.point([latlng.lng, latlng.lat]);
  const match = potensiData.features.find(feat => {
    try {
      return turf.booleanPointInPolygon(pt, feat);
    } catch (err) {
      return false;
    }
  });
  return match && match.properties ? (match.properties.kabupaten || '') : '';
}

function handleMapPickClick(latlng, kabupatenName = '') {
  const resolvedKab = kabupatenName || findKabupatenAtLatLng(latlng);
  if (isPickMapMode) {
    togglePickMapMode();
    openAddFasilitasModal(latlng.lat.toFixed(6), latlng.lng.toFixed(6), resolvedKab);
    return true;
  }
  if (isBufferPickMode) {
    toggleBufferMode();
    runBufferAt(latlng.lat, latlng.lng, resolvedKab || 'Titik Peta');
    return true;
  }
  return false;
}

map.on('click', function (e) {
  handleMapPickClick(e.latlng);
});

function openAddFasilitasModal(lat = '', lon = '', kabupaten = '') {
  document.getElementById('fasilitasModalTitle').innerHTML = '<i class="fa-solid fa-industry"></i> Tambah Fasilitas Kakao';
  document.getElementById('fasId').value = '';
  document.getElementById('fasNama').value = '';
  document.getElementById('fasKategori').value = 'UPH Pascapanen & Fermentasi';
  document.getElementById('fasKabupaten').value = kabupaten;
  document.getElementById('fasKecamatan').value = '';
  document.getElementById('fasStatus').value = 'Beroperasi / Terverifikasi';
  document.getElementById('fasLat').value = lat;
  document.getElementById('fasLon').value = lon;
  document.getElementById('fasAlamat').value = '';
  document.getElementById('fasKeterangan').value = '';
  document.getElementById('fasilitasModal').style.display = 'flex';
}

function openEditFasilitasModal(id) {
  const feat = fasilitasData.features.find(f => Number(f.properties.id) === Number(id));
  if (!feat) return;
  const p = feat.properties;
  document.getElementById('fasilitasModalTitle').innerHTML = '<i class="fa-solid fa-pen"></i> Edit Fasilitas Kakao';
  document.getElementById('fasId').value = p.id;
  document.getElementById('fasNama').value = p.nama_fasilitas || '';
  document.getElementById('fasKategori').value = p.kategori || 'UPH Pascapanen & Fermentasi';
  document.getElementById('fasKabupaten').value = p.kabupaten_kota || '';
  document.getElementById('fasKecamatan').value = p.kecamatan || '';
  document.getElementById('fasStatus').value = p.status_operasional || 'Beroperasi / Terverifikasi';
  document.getElementById('fasLat').value = feat.geometry.coordinates[1];
  document.getElementById('fasLon').value = feat.geometry.coordinates[0];
  document.getElementById('fasAlamat').value = p.alamat_lokasi || '';
  document.getElementById('fasKeterangan').value = p.keterangan_fungsi || '';
  document.getElementById('fasilitasModal').style.display = 'flex';
}

function closeFasilitasModal() {
  document.getElementById('fasilitasModal').style.display = 'none';
}

async function loadFasilitasFromDB() {
  try {
    const res = await fetch('api/fasilitas.php');
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const geojson = await res.json();
    fasilitasData = geojson;
    const badge = document.getElementById('fasilitas-count-badge');
    if (badge) badge.innerText = geojson.features.length;
    renderOverlays();
  } catch (err) {
    console.error('Gagal memuat fasilitas dari:', err);
    showToast('Database Belum Terhubung', 'Jalankan web melalui PHP Server (XAMPP/Laragon/Hosting) dan impor database/geokakao.sql.');
  }
}

async function saveFasilitas() {
  const id = document.getElementById('fasId').value;
  const payload = {
    id: id ? Number(id) : undefined,
    nama_fasilitas: document.getElementById('fasNama').value.trim(),
    kategori: document.getElementById('fasKategori').value,
    kabupaten_kota: document.getElementById('fasKabupaten').value.trim(),
    kecamatan: document.getElementById('fasKecamatan').value.trim(),
    status_operasional: document.getElementById('fasStatus').value,
    lat: parseFloat(document.getElementById('fasLat').value),
    lon: parseFloat(document.getElementById('fasLon').value),
    alamat_lokasi: document.getElementById('fasAlamat').value.trim(),
    keterangan_fungsi: document.getElementById('fasKeterangan').value.trim()
  };

  if (!payload.nama_fasilitas || !payload.kabupaten_kota || isNaN(payload.lat) || isNaN(payload.lon)) {
    alert('Nama fasilitas, Kabupaten/Kota, Latitude, dan Longitude wajib diisi!');
    return;
  }

  const method = id ? 'PUT' : 'POST';
  try {
    const res = await fetch('api/fasilitas.php', {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const out = await res.json();
    if (!res.ok) throw new Error(out.message || 'Gagal menyimpan');
    closeFasilitasModal();
    await loadFasilitasFromDB();
    showToast(id ? 'Fasilitas Diperbarui!' : 'Fasilitas Ditambahkan!', 'Data tersimpan permanen di database.');
  } catch (err) {
    alert('Error: ' + err.message);
  }
}

async function deleteFasilitas(id) {
  if (!confirm('Yakin ingin menghapus titik fasilitas ini dari database?')) return;
  try {
    const res = await fetch('api/fasilitas.php?id=' + encodeURIComponent(id), { method: 'DELETE' });
    const out = await res.json();
    if (!res.ok) throw new Error(out.message || 'Gagal menghapus');
    map.closePopup();
    await loadFasilitasFromDB();
    showToast('Fasilitas Dihapus!', 'Titik telah dihapus permanen dari database.');
  } catch (err) {
    alert('Error: ' + err.message);
  }
}

async function loadHargaDinamisFromDB() {
  try {
    const res = await fetch('api/harga.php');
    if (!res.ok) return;
    const json = await res.json();
    if (json.data && json.data.length > 0) {
      const latest = json.data[json.data.length - 1];
      document.getElementById('inputDemoPrice').value = latest.harga_prov;
      document.getElementById('inputDemoPesawaran').value = latest.prod_pesawaran;
      document.getElementById('inputDemoTotalProd').value = latest.prod_total;
      applyDemoData2024(false);
    }
  } catch (err) {
    console.warn('Harga dinamis belum termuat:', err);
  }
}

function applyDemoData2024(saveToDb = true) {
  const demoPrice = parseInt(document.getElementById('inputDemoPrice').value) || 32500;
  const demoPesawaran = parseInt(document.getElementById('inputDemoPesawaran').value) || 22850;
  const demoTotal = parseInt(document.getElementById('inputDemoTotalProd').value) || 48200;

  if (saveToDb) {
    fetch('api/harga.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        tahun: 2024,
        harga_prov: demoPrice,
        prod_pesawaran: demoPesawaran,
        prod_total: demoTotal
      })
    }).catch(err => console.warn('Gagal simpan harga ke database:', err));
  }

  const pct = (((demoPrice - 25284) / 25284) * 100).toFixed(2);
  priceSeries[2024] = { lampung: demoPrice, nasional: Math.round(demoPrice * 0.92), growth: (pct >= 0 ? '+' : '') + pct + '%' };

  const factors = {
    'Tulang Bawang Barat': 0.965, 'Kota Bandar Lampung': 1.022, 'Lampung Selatan': 1.018,
    'Lampung Tengah': 0.996, 'Lampung Timur': 0.998, 'Lampung Utara': 0.982,
    'Lampung Barat': 0.975, 'Pesisir Barat': 0.972, 'Tulang Bawang': 0.968,
    'Pesawaran': 1.025, 'Tanggamus': 1.012, 'Pringsewu': 1.005,
    'Kota Metro': 1.002, 'Way Kanan': 0.978, 'Mesuji': 0.960
  };

  const otherBase = Math.max(1000, demoTotal - demoPesawaran);
  const origOthers = 45637 - 21412;
  const scaleRatio = otherBase / origOthers;

  potensiData.features.forEach(f => {
    const p = f.properties;
    let factor = 1.0;
    for (let k in factors) { if (p.kabupaten.includes(k)) { factor = factors[k]; break; } }
    p.harga_2024 = Math.round(demoPrice * factor);
    p.prod_2024 = p.kabupaten.includes('Pesawaran') ? demoPesawaran : Math.round((p.prod_2023 || p.produksi_ton) * scaleRatio);
    p.luas_2024 = p.luas_2023 || p.luas_ha;
    p.prdk_2024 = p.luas_2024 > 0 ? Math.round((p.prod_2024 * 1000) / p.luas_2024) : 550;
  });

  centroidData.features.forEach(f => {
    const p = f.properties;
    let factor = 1.0;
    for (let k in factors) { if (p.kabupaten_kota.includes(k)) { factor = factors[k]; break; } }
    p.harga_2024 = Math.round(demoPrice * factor);
    p.prod_2024 = p.kabupaten_kota.includes('Pesawaran') ? demoPesawaran : Math.round((p.prod_2023 || p.produksi_2023_ton) * scaleRatio);
    p.luas_2024 = p.luas_2023 || p.luas_areal_2023_ha;
  });

  if (!has2024) {
    has2024 = true;
    const container = document.getElementById('year-buttons-container');
    const b2024 = document.createElement('button');
    b2024.className = 'year-btn';
    b2024.innerText = '2024 (SIM)';
    b2024.onclick = function () { setYear(2024); };
    container.appendChild(b2024);

    if (priceChart) {
      priceChart.data.labels.push('2024 (SIMULASI)');
      priceChart.data.datasets[0].data.push(demoPrice);
      priceChart.data.datasets[1].data.push(priceSeries[2024].nasional);
      priceChart.update();
    }
  } else {
    priceChart.data.datasets[0].data[5] = demoPrice;
    priceChart.data.datasets[1].data[5] = priceSeries[2024].nasional;
    priceChart.update();
  }

  closeDemoModal();
  setYear(2024);

  if (saveToDb) {
    showToast('Data 2024 (SIMULASI) Tersimpan!', 'Data tersimpan di database & peta diperbarui realtime.');
  }
}

window.onload = function () {
  initPriceChart();
  updatePriceBox();
  updateStats();
  renderPolygons();
  renderCentroids();
  renderOverlays();
  loadFasilitasFromDB();
  loadHargaDinamisFromDB();
};
