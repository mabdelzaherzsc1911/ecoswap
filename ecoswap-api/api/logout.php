<?php

header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(200);
    exit;
}

require_once "../config/db.php";

$headers = getallheaders();

if (!isset($headers["Authorization"])) {
    echo json_encode([
        "success" => false,
        "message" => "Token required"
    ]);
    exit;
}

// ✅ Extract the token
$token = str_replace("Bearer ", "", $headers["Authorization"]);

$stmt = $conn->prepare("SELECT id FROM users WHERE token = ?");
$stmt->bind_param("s", $token);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows == 0) {
    echo json_encode([
        "success" => false,
        "message" => "Invalid token or user already logged out"
    ]);
    exit;
}

$stmt->close();

// Remove token
$update = $conn->prepare("UPDATE users SET token = NULL WHERE token = ?");
$update->bind_param("s", $token);
$update->execute();
$update->close();

$conn->close();

echo json_encode([
    "success" => true,
    "message" => "Logged out successfully"
]);