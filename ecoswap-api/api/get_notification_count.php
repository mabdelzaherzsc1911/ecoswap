<?php

header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");

require_once("../config/db.php");

$user_id = intval($_GET["user_id"] ?? 0);

$stmt = $conn->prepare("
SELECT COUNT(*) AS total
FROM notifications
WHERE user_id = ?
AND is_read = 0
");

$stmt->bind_param("i",$user_id);
$stmt->execute();

$result = $stmt->get_result();
$row = $result->fetch_assoc();

echo json_encode([
    "success"=>true,
    "count"=>$row["total"]
]);