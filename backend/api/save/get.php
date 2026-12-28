<?php
header("Cache-Control: no-cache, must-revalidate"); //HTTP 1.1
header("Pragma: no-cache"); //HTTP 1.0
header('Content-Type: application/json; charset=utf-8');


require_once  __DIR__ . '/../../config.php';

use YasmineHusain\SylvanBinary\DB\DB;

$db = new DB();

$db->select('star_wars', ['*']);
$res = $db->execute();
if (!is_array($res) || empty($res[0])) {
    exit(json_encode([]));
}



echo json_encode([
    'updated_at' => $res[0]['updated_at'],
    'save_files' => json_decode($res[0]['save_files'])
]);
