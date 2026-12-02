<?php
/**
 * REST API untuk menyimpan dan mengambil data harga kakao dinamis (tahun 2024+).
 * Endpoint:
 *   GET    api/harga.php             -> Ambil semua data harga dinamis tersimpan
 *   POST   api/harga.php             -> Simpan / perbarui data harga tahun tertentu
 *   DELETE api/harga.php?tahun=2024  -> Hapus data harga tahun tertentu
 */

require_once __DIR__ . '/config.php';

try {
    $pdo = getDbConnection();
} catch (Throwable $e) {
    sendError(500, 'Koneksi database gagal: ' . $e->getMessage());
}

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $stmt = $pdo->query('SELECT tahun, harga_prov, prod_pesawaran, prod_total FROM harga_dinamis ORDER BY tahun ASC');
    echo json_encode(['status' => 'ok', 'data' => $stmt->fetchAll()], JSON_UNESCAPED_UNICODE);
    exit;
}

$data = readJsonBody();

if ($method === 'POST') {
    $tahun = (int) ($data['tahun'] ?? 2024);
    $hargaProv = (int) ($data['harga_prov'] ?? 0);
    $prodPesawaran = (int) ($data['prod_pesawaran'] ?? 22850);
    $prodTotal = (int) ($data['prod_total'] ?? 48200);

    if ($tahun < 2024 || $hargaProv <= 0) {
        sendError(400, 'Tahun (>= 2024) dan harga provinsi (> 0) wajib diisi.');
    }

    $stmt = $pdo->prepare(
        'INSERT INTO harga_dinamis (tahun, harga_prov, prod_pesawaran, prod_total)
         VALUES (:tahun, :harga_prov, :prod_pesawaran, :prod_total)
         ON DUPLICATE KEY UPDATE
           harga_prov = VALUES(harga_prov),
           prod_pesawaran = VALUES(prod_pesawaran),
           prod_total = VALUES(prod_total)'
    );
    $stmt->execute([
        ':tahun' => $tahun,
        ':harga_prov' => $hargaProv,
        ':prod_pesawaran' => $prodPesawaran,
        ':prod_total' => $prodTotal,
    ]);

    echo json_encode([
        'status' => 'ok',
        'message' => "Data harga tahun {$tahun} tersimpan di database.",
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

if ($method === 'DELETE') {
    $tahun = (int) ($_GET['tahun'] ?? $data['tahun'] ?? 0);
    if ($tahun < 2024) {
        sendError(400, 'Tahun tidak valid.');
    }

    $stmt = $pdo->prepare('DELETE FROM harga_dinamis WHERE tahun = :tahun');
    $stmt->execute([':tahun' => $tahun]);

    echo json_encode([
        'status' => 'ok',
        'message' => "Data tahun {$tahun} dihapus dari database.",
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

sendError(405, 'Metode HTTP tidak didukung.');
