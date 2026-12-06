<?php
require_once __DIR__ . '/../../config/Database.php';

class Harga
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::getConnection();
    }

    public function getAll(): array
    {
        $stmt = $this->db->query(
            'SELECT id_harga, tahun, harga, harga_nasional, satuan, sumber_data, status_data, updated_at
             FROM harga_kakao
             ORDER BY tahun ASC'
        );
        return $stmt->fetchAll();
    }

    public function upsert(array $data): void
    {
        $stmt = $this->db->prepare(
            'INSERT INTO harga_kakao (tahun, harga, harga_nasional, satuan, sumber_data, status_data)
             VALUES (:tahun, :harga, :harga_nasional, :satuan, :sumber_data, :status_data)
             ON DUPLICATE KEY UPDATE
                harga = VALUES(harga),
                harga_nasional = VALUES(harga_nasional),
                satuan = VALUES(satuan),
                sumber_data = VALUES(sumber_data),
                status_data = VALUES(status_data)'
        );
        $stmt->execute([
            ':tahun'          => (int) $data['tahun'],
            ':harga'          => (int) $data['harga'],
            ':harga_nasional' => isset($data['harga_nasional']) ? (int) $data['harga_nasional'] : null,
            ':satuan'         => trim((string) ($data['satuan'] ?? 'Rp/Kg')),
            ':sumber_data'    => trim((string) ($data['sumber_data'] ?? 'Input Dinamis WebGIS')),
            ':status_data'    => ($data['status_data'] === 'AKTUAL') ? 'AKTUAL' : 'SIMULASI',
        ]);
    }

    public function deleteByYear(int $tahun): bool
    {
        $stmt = $this->db->prepare('DELETE FROM harga_kakao WHERE tahun = :tahun');
        $stmt->execute([':tahun' => $tahun]);
        return $stmt->rowCount() > 0;
    }
}
