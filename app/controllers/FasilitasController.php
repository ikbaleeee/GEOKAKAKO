<?php
require_once __DIR__ . '/../models/Fasilitas.php';

class FasilitasController
{
    private Fasilitas $model;

    public function __construct()
    {
        $this->model = new Fasilitas();
    }

    public function index(?string $kategori = null): void
    {
        echo json_encode([
            'status' => 'ok',
            'data'   => $this->model->getAll($kategori),
        ], JSON_UNESCAPED_UNICODE);
    }

    public function store(array $input): void
    {
        $nama = trim((string) ($input['nama_fasilitas'] ?? ''));
        $kat = trim((string) ($input['kategori'] ?? ''));
        $kab = trim((string) ($input['kabupaten_kota'] ?? ''));
        $lon = $input['lon'] ?? null;
        $lat = $input['lat'] ?? null;

        if ($nama === '' || $kat === '' || $kab === '' || !is_numeric($lon) || !is_numeric($lat)) {
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => 'Nama fasilitas, kategori, kabupaten/kota, longitude, dan latitude wajib diisi.'], JSON_UNESCAPED_UNICODE);
            return;
        }

        $id = $this->model->create($input);
        http_response_code(201);
        echo json_encode([
            'status'  => 'ok',
            'id'      => $id,
            'message' => 'Fasilitas baru berhasil ditambahkan ke database.',
        ], JSON_UNESCAPED_UNICODE);
    }

    public function update(int $id, array $input): void
    {
        if ($id <= 0) {
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => 'ID fasilitas tidak valid.'], JSON_UNESCAPED_UNICODE);
            return;
        }
        $this->model->update($id, $input);
        echo json_encode(['status' => 'ok', 'message' => 'Data fasilitas berhasil diperbarui.'], JSON_UNESCAPED_UNICODE);
    }

    public function destroy(int $id): void
    {
        if ($id <= 0) {
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => 'ID fasilitas tidak valid.'], JSON_UNESCAPED_UNICODE);
            return;
        }
        $ok = $this->model->delete($id);
        if (!$ok) {
            http_response_code(404);
            echo json_encode(['status' => 'error', 'message' => 'Fasilitas tidak ditemukan.'], JSON_UNESCAPED_UNICODE);
            return;
        }
        echo json_encode(['status' => 'ok', 'message' => 'Fasilitas berhasil dihapus.'], JSON_UNESCAPED_UNICODE);
    }
}
