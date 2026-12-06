<?php
require_once __DIR__ . '/../../config/Database.php';

class Fasilitas
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::getConnection();
    }

    public function getAll(?string $kategori = null): array
    {
        if ($kategori && $kategori !== 'Semua') {
            $stmt = $this->db->prepare(
                'SELECT * FROM fasilitas_kakao WHERE kategori = :kategori ORDER BY id ASC'
            );
            $stmt->execute([':kategori' => $kategori]);
            return $stmt->fetchAll();
        }
        $stmt = $this->db->query('SELECT * FROM fasilitas_kakao ORDER BY id ASC');
        return $stmt->fetchAll();
    }

    public function create(array $data): int
    {
        $stmt = $this->db->prepare(
            'INSERT INTO fasilitas_kakao
                (nama_fasilitas, jenis_fasilitas, kategori, kabupaten_kota, kecamatan, alamat_lokasi,
                 status_operasional, sumber_verifikasi, keterangan_fungsi, lon, lat)
             VALUES
                (:nama_fasilitas, :jenis_fasilitas, :kategori, :kabupaten_kota, :kecamatan, :alamat_lokasi,
                 :status_operasional, :sumber_verifikasi, :keterangan_fungsi, :lon, :lat)'
        );
        $stmt->execute([
            ':nama_fasilitas'     => trim((string) $data['nama_fasilitas']),
            ':jenis_fasilitas'    => trim((string) ($data['jenis_fasilitas'] ?? 'Fasilitas Pascapanen')),
            ':kategori'           => trim((string) $data['kategori']),
            ':kabupaten_kota'     => trim((string) $data['kabupaten_kota']),
            ':kecamatan'          => trim((string) ($data['kecamatan'] ?? '-')),
            ':alamat_lokasi'      => trim((string) ($data['alamat_lokasi'] ?? '-')),
            ':status_operasional' => trim((string) ($data['status_operasional'] ?? 'Beroperasi / Terverifikasi')),
            ':sumber_verifikasi'  => trim((string) ($data['sumber_verifikasi'] ?? 'Digitasi Mandiri WebGIS')),
            ':keterangan_fungsi'  => trim((string) ($data['keterangan_fungsi'] ?? '-')),
            ':lon'                => (float) $data['lon'],
            ':lat'                => (float) $data['lat'],
        ]);
        return (int) $this->db->lastInsertId();
    }

    public function update(int $id, array $data): bool
    {
        $stmt = $this->db->prepare(
            'UPDATE fasilitas_kakao SET
                nama_fasilitas = :nama_fasilitas,
                jenis_fasilitas = :jenis_fasilitas,
                kategori = :kategori,
                kabupaten_kota = :kabupaten_kota,
                kecamatan = :kecamatan,
                alamat_lokasi = :alamat_lokasi,
                status_operasional = :status_operasional,
                sumber_verifikasi = :sumber_verifikasi,
                keterangan_fungsi = :keterangan_fungsi,
                lon = :lon,
                lat = :lat
             WHERE id = :id'
        );
        $stmt->execute([
            ':id'                 => $id,
            ':nama_fasilitas'     => trim((string) $data['nama_fasilitas']),
            ':jenis_fasilitas'    => trim((string) ($data['jenis_fasilitas'] ?? 'Fasilitas Pascapanen')),
            ':kategori'           => trim((string) $data['kategori']),
            ':kabupaten_kota'     => trim((string) $data['kabupaten_kota']),
            ':kecamatan'          => trim((string) ($data['kecamatan'] ?? '-')),
            ':alamat_lokasi'      => trim((string) ($data['alamat_lokasi'] ?? '-')),
            ':status_operasional' => trim((string) ($data['status_operasional'] ?? 'Beroperasi / Terverifikasi')),
            ':sumber_verifikasi'  => trim((string) ($data['sumber_verifikasi'] ?? 'Digitasi Mandiri WebGIS')),
            ':keterangan_fungsi'  => trim((string) ($data['keterangan_fungsi'] ?? '-')),
            ':lon'                => (float) $data['lon'],
            ':lat'                => (float) $data['lat'],
        ]);
        return $stmt->rowCount() >= 0;
    }

    public function delete(int $id): bool
    {
        $stmt = $this->db->prepare('DELETE FROM fasilitas_kakao WHERE id = :id');
        $stmt->execute([':id' => $id]);
        return $stmt->rowCount() > 0;
    }
}
