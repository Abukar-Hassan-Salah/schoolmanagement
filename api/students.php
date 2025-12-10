<?php
require_once 'db_connect.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $search = $_GET['search'] ?? '';
    
    $sql = "SELECT students.*, classes.name as grade_name 
            FROM students 
            LEFT JOIN classes ON students.grade_id = classes.id";
            
    if ($search) {
        $sql .= " WHERE students.full_name LIKE :search";
        $stmt = $pdo->prepare($sql);
        $stmt->execute(['search' => "%$search%"]);
    } else {
        $stmt = $pdo->query($sql);
    }
    
    $students = $stmt->fetchAll();
    echo json_encode($students);

} elseif ($method === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    
    $sql = "INSERT INTO students (full_name, grade_id, parent_name, phone, enrollment_date, is_active) 
            VALUES (?, ?, ?, ?, ?, ?)";
    
    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        $data['fullName'], 
        $data['gradeId'], 
        $data['parentName'], 
        $data['phone'], 
        $data['enrollmentDate'], 
        $data['isActive'] ? 1 : 0
    ]);
    
    echo json_encode(['id' => $pdo->lastInsertId()]);

} elseif ($method === 'PUT') {
    $data = json_decode(file_get_contents('php://input'), true);
    
    // Assumes ID is passed in the body or URL. Let's assume body for now or query param.
    // Ideally PUT should be /students.php?id=123
    $id = $_GET['id'] ?? $data['id'];
    
    if (!$id) {
        http_response_code(400);
        echo json_encode(['error' => 'ID required']);
        exit;
    }
    
    // Dynamic update builder
    $fields = [];
    $params = [];
    
    if (isset($data['fullName'])) { $fields[] = "full_name = ?"; $params[] = $data['fullName']; }
    if (isset($data['gradeId'])) { $fields[] = "grade_id = ?"; $params[] = $data['gradeId']; }
    if (isset($data['parentName'])) { $fields[] = "parent_name = ?"; $params[] = $data['parentName']; }
    if (isset($data['phone'])) { $fields[] = "phone = ?"; $params[] = $data['phone']; }
    if (isset($data['isActive'])) { $fields[] = "is_active = ?"; $params[] = $data['isActive'] ? 1 : 0; }
    
    $params[] = $id;
    
    $sql = "UPDATE students SET " . implode(", ", $fields) . " WHERE id = ?";
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    

    echo json_encode(['success' => true]);
}
