<?php
require_once __DIR__ . '/../../config/Database.php';

class Kabupaten
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::getConnection();
    }

    public function getAll(): array
    {
        $stmt = $this->db->query(
            'SELECT id_kabupaten, kode_kabupaten, nama_kabupaten, ibukota
             FROM kabupaten
             ORDER BY id_kabupaten ASC'
        );
        return $stmt->fetchAll();
    }

    public function getById(int $id): ?array
    {
        $stmt = $this->db->prepare(
            'SELECT id_kabupaten, kode_kabupaten, nama_kabupaten, ibukota
             FROM kabupaten WHERE id_kabupaten = :id'
        );
        $stmt->execute([':id' => $id]);
        $row = $stmt->fetch();
        return $row ?: null;
    }
}
