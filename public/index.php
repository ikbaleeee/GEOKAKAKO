<?php
/**
 * Front Controller Utama (public/index.php)
 */
require_once __DIR__ . '/../app/controllers/DashboardController.php';

$controller = new DashboardController();
$controller->index();
