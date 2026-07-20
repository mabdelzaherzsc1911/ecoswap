<?php

header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(200);
    exit;
}

require_once "../config/db.php";

$data = json_decode(file_get_contents("php://input"), true);

$email = trim($data["email"] ?? "");
$password = trim($data["password"] ?? "");

if (empty($email) || empty($password)) {
    echo json_encode([
        "success" => false,
        "message" => "Please enter email and password."
    ]);
    exit;
}

/*
|--------------------------------------------------------------------------
| Get user
|--------------------------------------------------------------------------
*/
$stmt = $conn->prepare("
SELECT
    id,
    name,
    email,
    password,
    img,
    phone,
    location,
    bio
FROM users
WHERE email = ?
");

$stmt->bind_param("s", $email);
$stmt->execute();

$result = $stmt->get_result();

if ($result->num_rows == 0) {
    echo json_encode([
        "success" => false,
        "message" => "User not found"
    ]);
    exit;
}

$user = $result->fetch_assoc();

/*
|--------------------------------------------------------------------------
| Verify password
|--------------------------------------------------------------------------
*/
if (!password_verify($password, $user["password"])) {
    echo json_encode([
        "success" => false,
        "message" => "Wrong password"
    ]);
    exit;
}

/*
|--------------------------------------------------------------------------
| Generate token
|--------------------------------------------------------------------------
*/
$token = bin2hex(random_bytes(32));

$update = $conn->prepare("
UPDATE users
SET token = ?
WHERE id = ?
");

$update->bind_param("si", $token, $user["id"]);
$update->execute();

/*
|--------------------------------------------------------------------------
| Return user
|--------------------------------------------------------------------------
*/
echo json_encode([
    "success" => true,
    "message" => "Login successful",
    "token" => $token,
    "user" => [
        "id" => $user["id"],
        "displayName" => $user["name"],
        "email" => $user["email"],
        "image" => $user["img"],
        "phone" => $user["phone"],
        "location" => $user["location"],
        "bio" => $user["bio"]
    ]
]);

$stmt->close();
$update->close();
$conn->close();

?>