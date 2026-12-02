<?php
/**
 * REST API CRUD untuk layer titik Fasilitas Pascapanen Kakao (GeoJSON).
 * Endpoint:
 *   GET    api/fasilitas.php          -> Ambil semua titik sebagai GeoJSON FeatureCollection
 *   POST   api/fasilitas.php          -> Tambah titik fasilitas baru
 *   PUT    api/fasilitas.php          -> Ubah data/koordinat fasilitas berdasarkan id
 *   DELETE api/fasilitas.php?id=123   -> Hapus fasilitas berdasarkan id
 */

require_once __DIR__ . '/config.php';

try {
    $pdo = getDbConnection();
} catch (Throwable $e) {
    sendError(500, 'Koneksi database gagal: ' . $e->getMessage());
}

$method = $_SERVER['REQUEST_METHOD'];
if ($method === 'POST' && isset($_GET['action'])) {
    if ($_GET['action'] === 'update') $method = 'PUT';
    if ($_GET['action'] === 'delete') $method = 'DELETE';
}

if ($method === 'GET') {
    $stmt = $pdo->query('SELECT * FROM fasilitas_kakao ORDER BY id ASC');
    $features = [];
    foreach ($stmt->fetchAll() as $row) {
        $lon = (float) $row['lon'];
        $lat = (float) $row['lat'];
        $row['id'] = (int) $row['id'];
        $row['lon'] = $lon;
        $row['lat'] = $lat;

        $features[] = [
            'type' => 'Feature',
            'properties' => $row,
            'geometry' => [
                'type' => 'Point',
                'coordinates' => [$lon, $lat],
            ],
        ];
    }

    echo json_encode([
        'type' => 'FeatureCollection',
        'name' => 'fasilitas_kakao_lampung',
        'features' => $features,
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

$data = readJsonBody();

if ($method === 'POST') {
    $nama = trim($data['nama_fasilitas'] ?? '');
    $kategori = trim($data['kategori'] ?? '');
    $kab = trim($data['kabupaten_kota'] ?? '');
    $lon = isset($data['lon']) ? (float) $data['lon'] : null;
    $lat = isset($data['lat']) ? (float) $data['lat'] : null;

    if ($nama === '' || $kategori === '' || $kab === '' || $lon === null || $lat === null) {
        sendError(400, 'Nama fasilitas, kategori, kabupaten/kota, longitude, dan latitude wajib diisi.');
    }

    $stmt = $pdo->prepare(
        'INSERT INTO fasilitas_kakao
         (nama_fasilitas, jenis_fasilitas, kategori, kabupaten_kota, kecamatan, alamat_lokasi, status_operasional, sumber_verifikasi, keterangan_fungsi, lon, lat)
         VALUES (:nama, :jenis, :kategori, :kab, :kec, :alamat, :status, :sumber, :ket, :lon, :lat)'
    );
    $stmt->execute([
        ':nama' => $nama,
        ':jenis' => trim($data['jenis_fasilitas'] ?? $kategori),
        ':kategori' => $kategori,
        ':kab' => $kab,
        ':kec' => trim($data['kecamatan'] ?? ''),
        ':alamat' => trim($data['alamat_lokasi'] ?? ''),
        ':status' => trim($data['status_operasional'] ?? 'Beroperasi / Terverifikasi'),
        ':sumber' => trim($data['sumber_verifikasi'] ?? 'Input WebGIS'),
        ':ket' => trim($data['keterangan_fungsi'] ?? ''),
        ':lon' => $lon,
        ':lat' => $lat,
    ]);

    http_response_code(201);
    echo json_encode([
        'status' => 'ok',
        'id' => (int) $pdo->lastInsertId(),
        'message' => 'Fasilitas berhasil ditambahkan ke database.',
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

if ($method === 'PUT') {
    $id = (int) ($data['id'] ?? $_GET['id'] ?? 0);
    $nama = trim($data['nama_fasilitas'] ?? '');
    $kategori = trim($data['kategori'] ?? '');
    $kab = trim($data['kabupaten_kota'] ?? '');
    $lon = isset($data['lon']) ? (float) $data['lon'] : null;
    $lat = isset($data['lat']) ? (float) $data['lat'] : null;

    if ($id <= 0 || $nama === '' || $kategori === '' || $kab === '' || $lon === null || $lat === null) {
        sendError(400, 'ID, nama fasilitas, kategori, kabupaten/kota, longitude, dan latitude wajib diisi.');
    }

    $stmt = $pdo->prepare(
        'UPDATE fasilitas_kakao SET
            nama_fasilitas = :nama,
            jenis_fasilitas = :jenis,
            kategori = :kategori,
            kabupaten_kota = :kab,
            kecamatan = :kec,
            alamat_lokasi = :alamat,
            status_operasional = :status,
            keterangan_fungsi = :ket,
            lon = :lon,
            lat = :lat
         WHERE id = :id'
    );
    $stmt->execute([
        ':id' => $id,
        ':nama' => $nama,
        ':jenis' => trim($data['jenis_fasilitas'] ?? $kategori),
        ':kategori' => $kategori,
        ':kab' => $kab,
        ':kec' => trim($data['kecamatan'] ?? ''),
        ':alamat' => trim($data['alamat_lokasi'] ?? ''),
        ':status' => trim($data['status_operasional'] ?? 'Beroperasi / Terverifikasi'),
        ':ket' => trim($data['keterangan_fungsi'] ?? ''),
        ':lon' => $lon,
        ':lat' => $lat,
    ]);

    echo json_encode([
        'status' => 'ok',
        'message' => 'Data fasilitas berhasil diperbarui.',
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

if ($method === 'DELETE') {
    $id = (int) ($_GET['id'] ?? $data['id'] ?? 0);
    if ($id <= 0) {
        sendError(400, 'Parameter id tidak valid.');
    }

    $stmt = $pdo->prepare('DELETE FROM fasilitas_kakao WHERE id = :id');
    $stmt->execute([':id' => $id]);

    echo json_encode([
        'status' => 'ok',
        'message' => 'Data fasilitas berhasil dihapus.',
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

sendError(405, 'Metode HTTP tidak didukung.');
