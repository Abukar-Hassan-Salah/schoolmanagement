<?php
require_once 'db_connect.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $sql = "SELECT fees.*, students.full_name as student_name 
            FROM fees 
            LEFT JOIN students ON fees.student_id = students.id";
    $stmt = $pdo->query($sql);
    echo json_encode($stmt->fetchAll());

} elseif ($method === 'POST') {
    // This could be creating a fee or updating one. 
    // To keep it simple, if ID is present, it's an update (like toggle status)
    
    $data = json_decode(file_get_contents('php://input'), true);
    
    if (isset($data['id'])) {
        // Update
        $fields = [];
        $params = [];
        
        if (isset($data['status'])) { $fields[] = "status = ?"; $params[] = $data['status']; }
        if (isset($data['amountPaid'])) { $fields[] = "amount_paid = ?"; $params[] = $data['amountPaid']; }
        if (isset($data['paymentDate'])) { $fields[] = "payment_date = ?"; $params[] = $data['paymentDate']; }
        
        $params[] = $data['id'];
        
        $sql = "UPDATE fees SET " . implode(", ", $fields) . " WHERE id = ?";
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        echo json_encode(['success' => true]);
    } else {
        // Create
        $sql = "INSERT INTO fees (student_id, month, amount_due, amount_paid, status) VALUES (?, ?, ?, ?, ?)";
        $stmt = $pdo->prepare($sql);
        $stmt->execute([
            $data['studentId'],
            $data['month'],
            $data['amountDue'],
            $data['amountPaid'] ?? 0,
            $data['status'] ?? 'Pending'
        ]);
        echo json_encode(['id' => $pdo->lastInsertId()]);
    }
}
?>
