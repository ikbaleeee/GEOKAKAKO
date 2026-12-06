<?php
require_once __DIR__ . '/../models/Harga.php';

class HargaController
{
    private Harga $model;

    public function __construct()
    {
        $this->model = new Harga();
    }

    public function index(): void
    {
        echo json_encode([
            'status' => 'ok',
            'data'   => $this->model->getAll(),
        ], JSON_UNESCAPED_UNICODE);
    }

    public function store(array $input): void
    {
        $tahun = (int) ($input['tahun'] ?? 0);
        $harga = (int) ($input['harga'] ?? 0);
        if ($tahun < 2000 || $tahun > 2100 || $harga <= 0) {
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => 'Tahun dan harga produsen (> 0) wajib diisi.'], JSON_UNESCAPED_UNICODE);
            return;
        }
        $this->model->upsert($input);
        echo json_encode([
            'status'  => 'ok',
            'message' => "Data harga tahun {$tahun} berhasil disimpan ke database.",
        ], JSON_UNESCAPED_UNICODE);
    }

    public function destroy(int $tahun): void
    {
        if ($tahun < 2000) {
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => 'Tahun tidak valid.'], JSON_UNESCAPED_UNICODE);
            return;
        }
        $this->model->deleteByYear($tahun);
        echo json_encode(['status' => 'ok', 'message' => "Data harga tahun {$tahun} dihapus."], JSON_UNESCAPED_UNICODE);
    }
}
