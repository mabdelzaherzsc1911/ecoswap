<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type");

require_once "../config/db.php";

if (!isset($_POST["user_id"])) {
    echo json_encode([
        "success" => false,
        "message" => "User ID is required."
    ]);
    exit;
}

$userId = intval($_POST["user_id"]);

if (!isset($_FILES["image"])) {
    echo json_encode([
        "success" => false,
        "message" => "No image uploaded."
    ]);
    exit;
}

$uploadDir = "../uploads/profile/";

if (!file_exists($uploadDir)) {
    mkdir($uploadDir, 0777, true);
}

$extension = strtolower(pathinfo($_FILES["image"]["name"], PATHINFO_EXTENSION));

$fileName = time() . "_" . rand(1000,9999) . "." . $extension;

$target = $uploadDir . $fileName;

if (!move_uploaded_file($_FILES["image"]["tmp_name"], $target)) {
    echo json_encode([
        "success" => false,
        "message" => "Upload failed."
    ]);
    exit;
}

$stmt = $conn->prepare("UPDATE users SET img=? WHERE id=?");
$stmt->bind_param("si", $fileName, $userId);

if ($stmt->execute()) {

    echo json_encode([
        "success" => true,
        "image" => $fileName,
        "message" => "Profile photo updated."
    ]);

} else {

    echo json_encode([
        "success" => false,
        "message" => "Database update failed."
    ]);
}

$stmt->close();
$conn->close();