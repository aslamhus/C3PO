<?php


require_once __DIR__ . '/vendor/autoload.php';

$dotenv = Dotenv\Dotenv::createImmutable(__DIR__);
$dotenv->load();
$dotenv->required(['ENV'])->notEmpty();
$dotenv->required('ENV')->allowedValues(['DEV', 'PRODUCTION']);

if ($_ENV['ENV'] === 'DEV') {
    ini_set('display_errors', 1);
    ini_set('display_startup_errors', 1);
    error_reporting(E_ALL);
}
