<?php
require_once 'db_connect.php';

$method = $_SERVER['REQUEST_METHOD'];
$type = $_GET['type'] ?? 'exam'; // 'exam' or 'result'

if ($method === 'GET') {
    if ($type === 'exam') {
        $stmt = $pdo->query("SELECT * FROM exams");
        echo json_encode($stmt->fetchAll());
    } elseif ($type === 'result') {
        $studentId = $_GET['studentId'] ?? null;
        if ($studentId) {
            $sql = "SELECT exam_results.*, exams.name as exam_name, exams.subject, exams.max_marks 
                    FROM exam_results 
                    LEFT JOIN exams ON exam_results.exam_id = exams.id 
                    WHERE student_id = ?";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([$studentId]);
            echo json_encode($stmt->fetchAll());
        } else {
            echo json_encode([]);
        }
    }

} elseif ($method === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    
    if ($type === 'exam') {
        $sql = "INSERT INTO exams (name, date, subject, max_marks) VALUES (?, ?, ?, ?)";
        $stmt = $pdo->prepare($sql);
        $stmt->execute([$data['name'], $data['date'], $data['subject'], $data['maxMarks']]);
        echo json_encode(['id' => $pdo->lastInsertId()]);
    } elseif ($type === 'result') {
        $sql = "INSERT INTO exam_results (exam_id, student_id, score) VALUES (?, ?, ?)";
        $stmt = $pdo->prepare($sql);
        $stmt->execute([$data['examId'], $data['studentId'], $data['score']]);
        echo json_encode(['id' => $pdo->lastInsertId()]);
    }
}
?>
