<?php

$url = $_GET['url'] ?? 'dashboard';

switch ($url) {

    case 'dashboard':
        require_once __DIR__.'/../controllers/DashboardController.php';
        break;

    case 'jobs':
        require_once __DIR__.'/../controllers/JobsController.php';
        break;

    case 'blogs':
        require_once __DIR__.'/../controllers/BlogController.php';
        break;

    case 'users':
        require_once __DIR__.'/../controllers/UsersController.php';
        break;

    case 'settings':
        require_once __DIR__.'/../controllers/SettingsController.php';
        break;

    case 'seo':
        require_once __DIR__.'/../controllers/SEOController.php';
        break;

    default:
        echo "404 Page Not Found!";
}
?>