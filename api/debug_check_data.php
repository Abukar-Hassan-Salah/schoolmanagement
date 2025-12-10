<?php
require_once 'db_connect.php';

echo "Checking Classes:\n";
$stmt = $pdo->query("SELECT * FROM classes");
$classes = $stmt->fetchAll();
if (empty($classes)) {
    echo "No classes found.\n";
} else {
    foreach ($classes as $c) {
        echo "ID: " . $c['id'] . " - Name: " . $c['name'] . "\n";
    }
}

echo "\nChecking Students:\n";
$stmt = $pdo->query("SELECT id, full_name, grade_id FROM students");
$students = $stmt->fetchAll();
if (empty($students)) {
    echo "No students found.\n";
} else {
    foreach ($students as $s) {
        echo "ID: " . $s['id'] . " - " . $s['full_name'] . " (Grade ID: " . $s['grade_id'] . ")\n";
    }
}
?>
