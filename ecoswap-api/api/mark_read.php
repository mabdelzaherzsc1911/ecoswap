<?php

header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

if ($_SERVER["REQUEST_METHOD"] == "OPTIONS") {
    http_response_code(200);
    exit;
}

require_once "../config/db.php";

$data = json_decode(file_get_contents("php://input"), true);

$conversation_id = intval($data["conversation_id"] ?? 0);

if ($conversation_id <= 0) {
    echo json_encode([
        "success" => false,
        "message" => "Invalid conversation id"
    ]);
    exit;
}

$sql = "UPDATE messages
        SET is_read = 1
        WHERE chat_id = ?";

$stmt = mysqli_prepare($conn, $sql);

if (!$stmt) {
    echo json_encode([
        "success" => false,
        "message" => mysqli_error($conn)
    ]);
    exit;
}

mysqli_stmt_bind_param($stmt, "i", $conversation_id);

if (!mysqli_stmt_execute($stmt)) {
    echo json_encode([
        "success" => false,
        "message" => mysqli_stmt_error($stmt)
    ]);
    exit;
}

echo json_encode([
    "success" => true,
    "message" => "Conversation marked as read"
]);