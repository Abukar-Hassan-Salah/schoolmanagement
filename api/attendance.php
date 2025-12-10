<?php
require_once 'db_connect.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $date = $_GET['date'] ?? '';
    $studentId = $_GET['studentId'] ?? '';
    
    if ($date) {
        $stmt = $pdo->prepare("SELECT * FROM attendance WHERE date = ?");
        $stmt->execute([$date]);
        echo json_encode($stmt->fetchAll());
    } elseif ($studentId) {
        $stmt = $pdo->prepare("SELECT * FROM attendance WHERE student_id = ? ORDER BY date DESC");
        $stmt->execute([$studentId]);
        echo json_encode($stmt->fetchAll());
    } else {
        echo json_encode([]);
    }

} elseif ($method === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    
    // Expecting an array of records or a single record
    // Handle array for bulk updates
    if (isset($data[0])) {
        $sql = "INSERT INTO attendance (student_id, date, status) VALUES (?, ?, ?)
                ON DUPLICATE KEY UPDATE status = VALUES(status)";
        $stmt = $pdo->prepare($sql);
        
        $pdo->beginTransaction();
        foreach ($data as $record) {
            $stmt->execute([$record['studentId'], $record['date'], $record['status']]);
        }
        $pdo->commit();
        echo json_encode(['success' => true]);
    } else {
        // Single record
         $sql = "INSERT INTO attendance (student_id, date, status) VALUES (?, ?, ?)
                ON DUPLICATE KEY UPDATE status = VALUES(status)";
        $stmt = $pdo->prepare($sql);
        $stmt->execute([$data['studentId'], $data['date'], $data['status']]);
        echo json_encode(['success' => true]);
    }
}
?>
