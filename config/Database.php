<?php
/**
 * Konfigurasi Koneksi Database MySQL (PDO) untuk GeoKaKao MVC.
 * Mendukung file konfigurasi lokal (config/database.local.php) atau
 * environment variables untuk hosting (InfinityFree / Railway / cPanel).
 */

class Database
{
    private static ?PDO $instance = null;

    public static function getConnection(): PDO
    {
        if (self::$instance !== null) {
            return self::$instance;
        }

        $localConfigPath = __DIR__ . '/database.local.php';
        $local = file_exists($localConfigPath) ? require $localConfigPath : [];

        $host = getenv('DB_HOST') ?: ($local['host'] ?? '127.0.0.1');
        $port = getenv('DB_PORT') ?: ($local['port'] ?? '3306');
        $name = getenv('DB_NAME') ?: ($local['name'] ?? 'geokakao_db');
        $user = getenv('DB_USER') ?: ($local['user'] ?? 'root');
        $pass = getenv('DB_PASS') !== false ? getenv('DB_PASS') : ($local['pass'] ?? '');

        $dsn = "mysql:host={$host};port={$port};dbname={$name};charset=utf8mb4";

        self::$instance = new PDO($dsn, $user, $pass, [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES   => false,
        ]);

        return self::$instance;
    }
}
