<?php
require_once 'db_connect.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $stmt = $pdo->query("SELECT * FROM teachers");
    $teachers = $stmt->fetchAll();
    echo json_encode($teachers);
} elseif ($method === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    $sql = "INSERT INTO teachers (name, subject, phone) VALUES (?, ?, ?)";
    $stmt= $pdo->prepare($sql);
    $stmt->execute([$data['name'], $data['subject'], $data['phone']]);
    echo json_encode(['id' => $pdo->lastInsertId()]);
}
?>
