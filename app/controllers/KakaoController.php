<?php
require_once __DIR__ . '/../models/Kabupaten.php';
require_once __DIR__ . '/../models/Kakao.php';

class KakaoController
{
    private Kabupaten $kabupatenModel;
    private Kakao $kakaoModel;

    public function __construct()
    {
        $this->kabupatenModel = new Kabupaten();
        $this->kakaoModel = new Kakao();
    }

    public function getKabupaten(): void
    {
        echo json_encode([
            'status' => 'ok',
            'data'   => $this->kabupatenModel->getAll(),
        ], JSON_UNESCAPED_UNICODE);
    }

    public function getTahun(): void
    {
        echo json_encode([
            'status' => 'ok',
            'data'   => $this->kakaoModel->getAvailableYears(),
        ], JSON_UNESCAPED_UNICODE);
    }

    public function getStatistik(int $tahun): void
    {
        $rows = $this->kakaoModel->getByYear($tahun);
        $validCount = count(array_filter($rows, fn($r) => $r['id_statistik'] !== null));
        echo json_encode([
            'status'  => 'ok',
            'tahun'   => $tahun,
            'lengkap' => ($validCount >= 15),
            'terisi'  => $validCount,
            'total_wilayah' => count($rows),
            'data'    => $rows,
        ], JSON_UNESCAPED_UNICODE);
    }

    public function getMcda(int $tahun): void
    {
        $res = $this->kakaoModel->calculateMcda($tahun);
        echo json_encode([
            'status'  => 'ok',
            'tahun'   => $res['tahun'],
            'lengkap' => $res['lengkap'],
            'data'    => $res['items'],
        ], JSON_UNESCAPED_UNICODE);
    }

    public function getTren(): void
    {
        echo json_encode([
            'status' => 'ok',
            'data'   => $this->kakaoModel->getTrendSeries(),
        ], JSON_UNESCAPED_UNICODE);
    }

    public function saveStatistik(array $input): void
    {
        // Mendukung input tunggal atau batch seluruh kabupaten
        if (isset($input['batch']) && is_array($input['batch'])) {
            $tahun = (int) ($input['tahun'] ?? 0);
            $sumber = trim((string) ($input['sumber_data'] ?? ''));
            $status = ($input['status_data'] ?? 'SIMULASI') === 'AKTUAL' ? 'AKTUAL' : 'SIMULASI';

            if ($tahun < 2000 || $tahun > 2100 || $sumber === '') {
                http_response_code(400);
                echo json_encode(['status' => 'error', 'message' => 'Tahun valid dan sumber data wajib diisi.'], JSON_UNESCAPED_UNICODE);
                return;
            }

            $saved = 0;
            foreach ($input['batch'] as $item) {
                $idKab = (int) ($item['id_kabupaten'] ?? 0);
                $prod = (float) ($item['produksi_ton'] ?? -1);
                $luas = (float) ($item['luas_areal_ha'] ?? -1);
                $prdk = (float) ($item['produktivitas_kg_ha'] ?? -1);
                if ($idKab <= 0 || $prod < 0 || $luas < 0 || $prdk < 0) {
                    continue;
                }
                $this->kakaoModel->upsertStatistik([
                    'id_kabupaten'        => $idKab,
                    'tahun'               => $tahun,
                    'produksi_ton'        => $prod,
                    'luas_areal_ha'       => $luas,
                    'produktivitas_kg_ha' => $prdk,
                    'sumber_data'         => $sumber,
                    'status_data'         => $status,
                ]);
                $saved++;
            }

            if ($saved === 0) {
                http_response_code(400);
                echo json_encode(['status' => 'error', 'message' => 'Tidak ada baris data valid yang dapat disimpan.'], JSON_UNESCAPED_UNICODE);
                return;
            }

            echo json_encode([
                'status'  => 'ok',
                'message' => "Berhasil menyimpan {$saved} data kabupaten untuk tahun {$tahun} ({$status}).",
            ], JSON_UNESCAPED_UNICODE);
            return;
        }

        // Input tunggal per kabupaten/kota
        $idKab = (int) ($input['id_kabupaten'] ?? 0);
        $tahun = (int) ($input['tahun'] ?? 0);
        $prod = $input['produksi_ton'] ?? null;
        $luas = $input['luas_areal_ha'] ?? null;
        $prdk = $input['produktivitas_kg_ha'] ?? null;
        $sumber = trim((string) ($input['sumber_data'] ?? ''));
        $status = ($input['status_data'] ?? 'SIMULASI') === 'AKTUAL' ? 'AKTUAL' : 'SIMULASI';

        if ($idKab <= 0 || $tahun < 2000 || $tahun > 2100 || $prod === null || $luas === null || $prdk === null || $sumber === '') {
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => 'Seluruh field wajib diisi dengan nilai yang valid.'], JSON_UNESCAPED_UNICODE);
            return;
        }
        if ((float) $prod < 0 || (float) $luas < 0 || (float) $prdk < 0) {
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => 'Nilai produksi, luas areal, dan produktivitas tidak boleh negatif.'], JSON_UNESCAPED_UNICODE);
            return;
        }

        $this->kakaoModel->upsertStatistik([
            'id_kabupaten'        => $idKab,
            'tahun'               => $tahun,
            'produksi_ton'        => (float) $prod,
            'luas_areal_ha'       => (float) $luas,
            'produktivitas_kg_ha' => (float) $prdk,
            'sumber_data'         => $sumber,
            'status_data'         => $status,
        ]);

        echo json_encode([
            'status'  => 'ok',
            'message' => "Data statistik kakao tahun {$tahun} ({$status}) berhasil disimpan ke database.",
        ], JSON_UNESCAPED_UNICODE);
    }

    public function deleteStatistik(int $id): void
    {
        if ($id <= 0) {
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => 'ID statistik tidak valid.'], JSON_UNESCAPED_UNICODE);
            return;
        }
        $ok = $this->kakaoModel->deleteStatistik($id);
        if (!$ok) {
            http_response_code(404);
            echo json_encode(['status' => 'error', 'message' => 'Data statistik tidak ditemukan.'], JSON_UNESCAPED_UNICODE);
            return;
        }
        echo json_encode(['status' => 'ok', 'message' => 'Data statistik berhasil dihapus.'], JSON_UNESCAPED_UNICODE);
    }
}
