<?php
require_once 'db_connect.php';

try {
    if ($pdo) {
        echo json_encode(["status" => "success", "message" => "Database Connected Successfully!"]);
    }
} catch (Exception $e) {
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
?>
