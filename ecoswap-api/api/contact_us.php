<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type");

require_once("../config/db.php");

$data = json_decode(file_get_contents("php://input"), true);

$firstName = trim($data["first_name"] ?? "");
$lastName  = trim($data["last_name"] ?? "");
$email     = trim($data["email"] ?? "");
$feedback  = trim($data["feedback"] ?? "");

// Validate required fields
if (
    empty($firstName) ||
    empty($lastName) ||
    empty($email) ||
    empty($feedback)
) {
    echo json_encode([
        "success" => false,
        "message" => "Please fill all required fields."
    ]);
    exit;
}

// Validate email
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo json_encode([
        "success" => false,
        "message" => "Invalid email."
    ]);
    exit;
}

// Insert into database
$stmt = $conn->prepare("
INSERT INTO contact_messages
(first_name, last_name, email, feedback)
VALUES (?, ?, ?, ?)
");

$stmt->bind_param(
    "ssss",
    $firstName,
    $lastName,
    $email,
    $feedback
);

if ($stmt->execute()) {

    echo json_encode([
        "success" => true,
        "message" => "Message sent successfully."
    ]);

} else {

    echo json_encode([
        "success" => false,
        "message" => "Failed to send message."
    ]);

}

$stmt->close();
$conn->close();
?>
