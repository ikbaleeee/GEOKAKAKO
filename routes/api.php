<?php
/**
 * Router API Terpusat (routes/api.php)
 * Menangani seluruh endpoint REST API untuk GeoKaKao MVC.
 */

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

require_once __DIR__ . '/../app/controllers/KakaoController.php';
require_once __DIR__ . '/../app/controllers/FasilitasController.php';
require_once __DIR__ . '/../app/controllers/HargaController.php';

$endpoint = $_GET['endpoint'] ?? '';
$method   = $_SERVER['REQUEST_METHOD'];

$rawBody = file_get_contents('php://input');
$input   = $rawBody ? (json_decode($rawBody, true) ?: $_POST) : $_POST;

try {
    switch ($endpoint) {
        case 'health':
            Database::getConnection();
            echo json_encode(['status' => 'ok', 'db_connected' => true, 'message' => 'Koneksi MySQL geokakao_db aktif'], JSON_UNESCAPED_UNICODE);
            break;

        case 'kabupaten':
            (new KakaoController())->getKabupaten();
            break;

        case 'tahun':
            (new KakaoController())->getTahun();
            break;

        case 'statistik':
            $ctrl = new KakaoController();
            if ($method === 'GET') {
                $tahun = (int) ($_GET['tahun'] ?? 2023);
                $ctrl->getStatistik($tahun);
            } elseif ($method === 'POST' || $method === 'PUT') {
                $ctrl->saveStatistik($input);
            } elseif ($method === 'DELETE') {
                $id = (int) ($_GET['id'] ?? $input['id_statistik'] ?? 0);
                $ctrl->deleteStatistik($id);
            } else {
                http_response_code(405);
                echo json_encode(['status' => 'error', 'message' => 'Metode HTTP tidak didukung.']);
            }
            break;

        case 'mcda':
            $tahun = (int) ($_GET['tahun'] ?? 2023);
            (new KakaoController())->getMcda($tahun);
            break;

        case 'tren':
            (new KakaoController())->getTren();
            break;

        case 'fasilitas':
            $ctrl = new FasilitasController();
            if ($method === 'GET') {
                $kat = $_GET['kategori'] ?? null;
                $ctrl->index($kat);
            } elseif ($method === 'POST') {
                $ctrl->store($input);
            } elseif ($method === 'PUT') {
                $id = (int) ($_GET['id'] ?? $input['id'] ?? 0);
                $ctrl->update($id, $input);
            } elseif ($method === 'DELETE') {
                $id = (int) ($_GET['id'] ?? $input['id'] ?? 0);
                $ctrl->destroy($id);
            } else {
                http_response_code(405);
                echo json_encode(['status' => 'error', 'message' => 'Metode HTTP tidak didukung.']);
            }
            break;

        case 'harga':
            $ctrl = new HargaController();
            if ($method === 'GET') {
                $ctrl->index();
            } elseif ($method === 'POST' || $method === 'PUT') {
                $ctrl->store($input);
            } elseif ($method === 'DELETE') {
                $tahun = (int) ($_GET['tahun'] ?? $input['tahun'] ?? 0);
                $ctrl->destroy($tahun);
            } else {
                http_response_code(405);
                echo json_encode(['status' => 'error', 'message' => 'Metode HTTP tidak didukung.']);
            }
            break;

        default:
            http_response_code(404);
            echo json_encode(['status' => 'error', 'message' => "Endpoint '{$endpoint}' tidak ditemukan."], JSON_UNESCAPED_UNICODE);
            break;
    }
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode([
        'status'       => 'error',
        'db_connected' => false,
        'message'      => 'Kesalahan server / database: ' . $e->getMessage(),
    ], JSON_UNESCAPED_UNICODE);
}
