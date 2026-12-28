<?php
header("Cache-Control: no-cache, must-revalidate"); //HTTP 1.1
header("Pragma: no-cache"); //HTTP 1.0
header('Content-Type: application/json; charset=utf-8');


require_once  __DIR__ . '/../../config.php';

use YasmineHusain\SylvanBinary\DB\DB;

$db = new DB();
$save_files = json_decode(file_get_contents('php://input'), true);
if (!is_array($save_files)) {
    http_response_code(400);
    exit(json_encode(['error' => 'bad data']));
}
$save_files = json_encode($save_files);
$pdo = $db->getPdo();


$stmt = $pdo->prepare("INSERT INTO star_wars (save_files, id) VALUES (?, 1) 
                        ON DUPLICATE KEY UPDATE save_files = ?");
$result = $stmt->execute([
    $save_files,
    $save_files
]);
if ($result === false) {
    throw new \Exception('Error update save files: ' . $stmt->errorInfo()[2]);
}



echo json_encode(['res' => $result, 'data' => $save_files]);
