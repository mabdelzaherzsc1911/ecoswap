<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET");
header("Access-Control-Allow-Headers: Content-Type");

require_once "../config/db.php";

$email = trim($_GET["email"] ?? "");

if (empty($email)) {
    echo json_encode([
        "success" => false,
        "message" => "Email is required."
    ]);
    exit;
}

$stmt = $conn->prepare("SELECT id FROM users WHERE email = ?");
$stmt->bind_param("s", $email);
$stmt->execute();

$result = $stmt->get_result();

$exists = $result->num_rows > 0;

echo json_encode([
    "success" => true,
    "exists" => $exists
]);

$stmt->close();
$conn->close();
?>