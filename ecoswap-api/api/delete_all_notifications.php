<?php

header("Content-Type: application/json");

require_once("../config/db.php");

$user_id=intval($_POST["user_id"] ?? 0);

$stmt=$conn->prepare(
"DELETE FROM notifications
WHERE user_id=?");

$stmt->bind_param("i",$user_id);

$stmt->execute();

echo json_encode([
    "success"=>true
]);