<?php

header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");

require_once "../config/db.php";

$user_id = intval($_GET["user_id"] ?? 0);

if ($user_id <= 0) {
    echo json_encode([
        "success" => false,
        "message" => "Invalid user id"
    ]);
    exit;
}

$stmt = $conn->prepare("
    SELECT COUNT(*) AS total
    FROM successful_swaps
    WHERE requester_id = ?
       OR owner_id = ?
");

$stmt->bind_param("ii", $user_id, $user_id);
$stmt->execute();

$result = $stmt->get_result()->fetch_assoc();

echo json_encode([
    "success" => true,
    "total" => (int)$result["total"]
]);

?>