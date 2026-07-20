<?php

header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: POST");

require_once "../config/db.php";

$data = json_decode(file_get_contents("php://input"), true);

$email = trim($data["email"] ?? "");

if ($email == "") {
    echo json_encode([
        "success" => false,
        "message" => "Email is required."
    ]);
    exit;
}

// Check if user exists
$stmt = $conn->prepare("SELECT id FROM users WHERE email=?");
$stmt->bind_param("s", $email);
$stmt->execute();

$result = $stmt->get_result();

if ($result->num_rows == 0) {
    echo json_encode([
        "success" => false,
        "message" => "Email not found."
    ]);
    exit;
}

// Generate token
$token = bin2hex(random_bytes(32));

// Expire after 1 hour
$expires = date("Y-m-d H:i:s", strtotime("+1 hour"));

// Save token
$stmt = $conn->prepare("
UPDATE users
SET reset_token=?,
    reset_expires=?
WHERE email=?
");

$stmt->bind_param(
    "sss",
    $token,
    $expires,
    $email
);

$stmt->execute();

$link = "http://localhost:3000/reset-password?token=".$token;

echo json_encode([
    "success" => true,
    "message" => "Reset link generated.",
    "link" => $link
]);