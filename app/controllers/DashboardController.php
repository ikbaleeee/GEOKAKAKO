<?php
class DashboardController
{
    public function index(): void
    {
        $appTitle = 'GeoKaKao: Sistem Pendukung Keputusan WebGIS Sentra Kakao Lampung';
        require __DIR__ . '/../views/dashboard.php';
    }
}
