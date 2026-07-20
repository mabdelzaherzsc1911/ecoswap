<?php

header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type");

require_once "../config/db.php";

$data = json_decode(file_get_contents("php://input"), true);

$token    = trim($data["token"] ?? "");
$name     = trim($data["name"] ?? "");
$email    = trim($data["email"] ?? "");
$phone    = trim($data["phone"] ?? "");
$location = trim($data["location"] ?? "");
$bio      = trim($data["bio"] ?? "");

if (empty($token)) {
    echo json_encode([
        "success" => false,
        "message" => "Token required"
    ]);
    exit;
}

$stmt = $conn->prepare("
UPDATE users
SET
    name=?,
    email=?,
    phone=?,
    location=?,
    bio=?
WHERE token=?
");

$stmt->bind_param(
    "ssssss",
    $name,
    $email,
    $phone,
    $location,
    $bio,
    $token
);

if($stmt->execute()){

    echo json_encode([
        "success"=>true,
        "message"=>"Profile updated successfully"
    ]);

}else{

    echo json_encode([
        "success"=>false,
        "message"=>"Update failed"
    ]);

}

$stmt->close();
$conn->close();