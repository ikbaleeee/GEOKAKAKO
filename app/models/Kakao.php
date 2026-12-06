<?php
require_once __DIR__ . '/../../config/Database.php';

class Kakao
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::getConnection();
    }

    public function getAvailableYears(): array
    {
        $stmt = $this->db->query(
            'SELECT tahun,
                    COUNT(*) AS jumlah_kabupaten,
                    SUM(CASE WHEN status_data = "SIMULASI" THEN 1 ELSE 0 END) AS jumlah_simulasi
             FROM statistik_kakao
             GROUP BY tahun
             ORDER BY tahun ASC'
        );
        $rows = $stmt->fetchAll();
        foreach ($rows as &$r) {
            $r['tahun'] = (int) $r['tahun'];
            $r['jumlah_kabupaten'] = (int) $r['jumlah_kabupaten'];
            $r['lengkap'] = ($r['jumlah_kabupaten'] >= 15);
            $r['status_periode'] = ((int) $r['jumlah_simulasi'] > 0) ? 'SIMULASI' : 'AKTUAL';
        }
        return $rows;
    }

    public function getByYear(int $tahun): array
    {
        $stmt = $this->db->prepare(
            'SELECT s.id_statistik, k.id_kabupaten, k.kode_kabupaten, k.nama_kabupaten, k.ibukota,
                    s.tahun, s.produksi_ton, s.luas_areal_ha, s.produktivitas_kg_ha,
                    s.sumber_data, s.status_data, s.updated_at
             FROM kabupaten k
             LEFT JOIN statistik_kakao s
               ON k.id_kabupaten = s.id_kabupaten AND s.tahun = :tahun
             ORDER BY k.id_kabupaten ASC'
        );
        $stmt->execute([':tahun' => $tahun]);
        return $stmt->fetchAll();
    }

    public function getTrendSeries(): array
    {
        $stmt = $this->db->query(
            'SELECT s.tahun,
                    SUM(s.produksi_ton) AS total_produksi,
                    SUM(s.luas_areal_ha) AS total_luas,
                    AVG(NULLIF(s.produktivitas_kg_ha, 0)) AS rata_produktivitas,
                    COUNT(s.id_statistik) AS jumlah_kabupaten,
                    MAX(s.status_data) AS status_data
             FROM statistik_kakao s
             GROUP BY s.tahun
             ORDER BY s.tahun ASC'
        );
        return $stmt->fetchAll();
    }

    public function upsertStatistik(array $data): int
    {
        $stmt = $this->db->prepare(
            'INSERT INTO statistik_kakao
                (id_kabupaten, tahun, produksi_ton, luas_areal_ha, produktivitas_kg_ha, sumber_data, status_data)
             VALUES
                (:id_kabupaten, :tahun, :produksi_ton, :luas_areal_ha, :produktivitas_kg_ha, :sumber_data, :status_data)
             ON DUPLICATE KEY UPDATE
                produksi_ton = VALUES(produksi_ton),
                luas_areal_ha = VALUES(luas_areal_ha),
                produktivitas_kg_ha = VALUES(produktivitas_kg_ha),
                sumber_data = VALUES(sumber_data),
                status_data = VALUES(status_data)'
        );
        $stmt->execute([
            ':id_kabupaten'        => (int) $data['id_kabupaten'],
            ':tahun'               => (int) $data['tahun'],
            ':produksi_ton'        => (float) $data['produksi_ton'],
            ':luas_areal_ha'       => (float) $data['luas_areal_ha'],
            ':produktivitas_kg_ha' => (float) $data['produktivitas_kg_ha'],
            ':sumber_data'         => trim((string) $data['sumber_data']),
            ':status_data'         => ($data['status_data'] === 'SIMULASI') ? 'SIMULASI' : 'AKTUAL',
        ]);
        return (int) $this->db->lastInsertId();
    }

    public function deleteStatistik(int $id): bool
    {
        $stmt = $this->db->prepare('DELETE FROM statistik_kakao WHERE id_statistik = :id');
        $stmt->execute([':id' => $id]);
        return $stmt->rowCount() > 0;
    }

    /**
     * Perhitungan dinamis MCDA (Weighted Linear Combination) untuk tahun tertentu.
     * Bobot resmi penelitian: Produksi 40%, Luas Areal 35%, Produktivitas 25%.
     */
    public function calculateMcda(int $tahun): array
    {
        $rows = $this->getByYear($tahun);
        $validRows = array_filter($rows, fn($r) => $r['id_statistik'] !== null);

        if (empty($validRows)) {
            return ['tahun' => $tahun, 'lengkap' => false, 'items' => []];
        }

        $prods = array_column($validRows, 'produksi_ton');
        $luass = array_column($validRows, 'luas_areal_ha');
        $prdks = array_column($validRows, 'produktivitas_kg_ha');

        $minP = min($prods); $maxP = max($prods);
        $minL = min($luass); $maxL = max($luass);
        $minR = min($prdks); $maxR = max($prdks);

        $results = [];
        foreach ($rows as $r) {
            if ($r['id_statistik'] === null) {
                $results[] = [
                    'id_kabupaten'        => (int) $r['id_kabupaten'],
                    'kode_kabupaten'      => $r['kode_kabupaten'],
                    'nama_kabupaten'      => $r['nama_kabupaten'],
                    'ibukota'             => $r['ibukota'],
                    'tahun'               => $tahun,
                    'data_tersedia'       => false,
                    'produksi_ton'        => null,
                    'luas_areal_ha'       => null,
                    'produktivitas_kg_ha' => null,
                    'skor_komposit'       => null,
                    'prioritas'           => 'Belum Ada Data',
                    'alasan'              => 'Data kabupaten belum diinput untuk periode ini.',
                    'rekomendasi'         => 'Lengkapi data statistik kabupaten pada periode terpilih.',
                    'status_data'         => null,
                ];
                continue;
            }

            $p = (float) $r['produksi_ton'];
            $l = (float) $r['luas_areal_ha'];
            $v = (float) $r['produktivitas_kg_ha'];

            $normP = ($maxP > $minP) ? (($p - $minP) / ($maxP - $minP)) * 100.0 : 0.0;
            $normL = ($maxL > $minL) ? (($l - $minL) / ($maxL - $minL)) * 100.0 : 0.0;
            $normR = ($maxR > $minR) ? (($v - $minR) / ($maxR - $minR)) * 100.0 : 0.0;

            $skor = round(0.40 * $normP + 0.35 * $normL + 0.25 * $normR, 2);

            if ($skor >= 35.0) {
                $prio = 'Tinggi';
                $alasan = "Skor komposit {$skor} (>= 35) didukung kontribusi produksi ({$p} Ton) dan luas areal ({$l} Ha) dominan.";
                $rekom = 'Prioritas utama peremajaan, penguatan UPH fermentasi, dan hilirisasi ekspor.';
            } elseif ($skor >= 20.0) {
                $prio = 'Sedang';
                $alasan = "Skor komposit {$skor} (20 - <35) dengan produktivitas {$v} Kg/Ha yang potensial ditingkatkan.";
                $rekom = 'Prioritas intensifikasi budidaya, perluasan areal terukur, dan penambahan UPH.';
            } else {
                $prio = 'Rendah';
                $alasan = "Skor komposit {$skor} (< 20) karena basis produksi dan luas areal kakao relatif kecil.";
                $rekom = 'Pemeliharaan kebun eksisting dan diversifikasi komoditas unggulan lokal.';
            }

            $results[] = [
                'id_kabupaten'        => (int) $r['id_kabupaten'],
                'kode_kabupaten'      => $r['kode_kabupaten'],
                'nama_kabupaten'      => $r['nama_kabupaten'],
                'ibukota'             => $r['ibukota'],
                'tahun'               => $tahun,
                'data_tersedia'       => true,
                'produksi_ton'        => $p,
                'luas_areal_ha'       => $l,
                'produktivitas_kg_ha' => $v,
                'skor_komposit'       => $skor,
                'prioritas'           => $prio,
                'alasan'              => $alasan,
                'rekomendasi'         => $rekom,
                'sumber_data'         => $r['sumber_data'],
                'status_data'         => $r['status_data'],
            ];
        }

        usort($results, function ($a, $b) {
            return ($b['skor_komposit'] ?? -1) <=> ($a['skor_komposit'] ?? -1);
        });

        $rank = 1;
        foreach ($results as &$item) {
            $item['peringkat'] = $item['data_tersedia'] ? $rank++ : null;
        }

        return [
            'tahun'   => $tahun,
            'lengkap' => (count($validRows) >= 15),
            'items'   => $results,
        ];
    }
}
