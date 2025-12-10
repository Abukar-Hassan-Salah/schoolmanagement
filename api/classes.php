<?php
require_once 'db_connect.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    // Join with teachers to get teacher name
    $sql = "SELECT classes.*, teachers.name as teacher_name 
            FROM classes 
            LEFT JOIN teachers ON classes.teacher_id = teachers.id";
    $stmt = $pdo->query($sql);
    $classes = $stmt->fetchAll();
    echo json_encode($classes);
} elseif ($method === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    $sql = "INSERT INTO classes (name, teacher_id) VALUES (?, ?)";
    $stmt= $pdo->prepare($sql);

    $teacherId = $data['teacherId'] ?? $data['teacher_id'] ?? null;
    $stmt->execute([$data['name'], $teacherId]);
    echo json_encode(['id' => $pdo->lastInsertId()]);
}
?>
