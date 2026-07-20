<?php

header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");

require_once("../config/db.php");

$user_id = intval($_POST["user_id"] ?? 0);

$stmt = $conn->prepare("
UPDATE notifications
SET is_read = 1
WHERE user_id = ?
");

$stmt->bind_param("i", $user_id);
$stmt->execute();

echo json_encode([
    "success" => true
]);