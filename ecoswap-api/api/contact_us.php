<?php
// ── CORS: allow your React dev server to call this endpoint ──
header("Access-Control-Allow-Origin: *"); // ← for production, replace * with your exact frontend origin
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json");

// Preflight request — browser sends this before the real POST
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(["success" => false, "message" => "Method not allowed."]);
    exit;
}

// ── Read JSON body ──
$raw = file_get_contents("php://input");
$data = json_decode($raw, true);

if (!$data) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Invalid JSON body."]);
    exit;
}

$firstName = trim($data['first_name'] ?? '');
$lastName  = trim($data['last_name'] ?? '');
$email     = trim($data['email'] ?? '');
$feedback  = trim($data['feedback'] ?? '');

// ── Basic validation (mirrors the frontend checks) ──
$errors = [];

if ($firstName === '') $errors[] = "First name is required.";
if ($lastName === '')  $errors[] = "Last name is required.";
if ($feedback === '')  $errors[] = "Feedback is required.";

if (!preg_match('/^[a-z0-9._%+-]+@gmail\.com$/', $email)) {
    $errors[] = "Email must be all lowercase and end with @gmail.com.";
}

if (!empty($errors)) {
    http_response_code(422);
    echo json_encode(["success" => false, "message" => implode(" ", $errors)]);
    exit;
}

// ── Database connection ──
// Update these to match your actual DB credentials.
$dbHost = "localhost";
$dbName = "ecoswap"; // ← change to your actual database name
$dbUser = "root";
$dbPass = "";

try {
    $pdo = new PDO(
        "mysql:host={$dbHost};dbname={$dbName};charset=utf8mb4",
        $dbUser,
        $dbPass,
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
    );
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Database connection failed."]);
    exit;
}

// ── Insert into contact_messages table ──
// Run this once in phpMyAdmin / your DB tool if the table doesn't exist yet:
//
// CREATE TABLE contact_messages (
//   id INT AUTO_INCREMENT PRIMARY KEY,
//   first_name VARCHAR(100) NOT NULL,
//   last_name VARCHAR(100) NOT NULL,
//   email VARCHAR(150) NOT NULL,
//   feedback TEXT NOT NULL,
//   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
// );

try {
    $stmt = $pdo->prepare(
        "INSERT INTO contact_messages (first_name, last_name, email, feedback)
         VALUES (:first_name, :last_name, :email, :feedback)"
    );
    $stmt->execute([
        ':first_name' => $firstName,
        ':last_name'  => $lastName,
        ':email'      => $email,
        ':feedback'   => $feedback,
    ]);

    echo json_encode(["success" => true, "message" => "Message received."]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Could not save your message."]);
}
