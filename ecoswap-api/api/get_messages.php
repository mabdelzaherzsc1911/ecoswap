<?php

header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(200);
    exit;
}

require_once "../config/db.php";

$chat_id = intval($_GET["conversation_id"] ?? 0);

if ($chat_id <= 0) {
    echo json_encode([
        "success" => false,
        "message" => "Invalid conversation id"
    ]);
    exit;
}

$sql = "
SELECT
    id,
    sender_id,
    item_id,
    message,
    is_read,
    created_at
FROM messages
WHERE chat_id = ?
ORDER BY created_at ASC
";

$stmt = mysqli_prepare($conn, $sql);

if (!$stmt) {
    echo json_encode([
        "success" => false,
        "message" => mysqli_error($conn)
    ]);
    exit;
}

mysqli_stmt_bind_param($stmt, "i", $chat_id);

if (!mysqli_stmt_execute($stmt)) {
    echo json_encode([
        "success" => false,
        "message" => mysqli_stmt_error($stmt)
    ]);
    exit;
}

$result = mysqli_stmt_get_result($stmt);

$messages = [];

while ($row = mysqli_fetch_assoc($result)) {

    $messages[] = [
        "id" => intval($row["id"]),
        "senderId" => intval($row["sender_id"]),
        "content" => $row["message"],
        "productId" => $row["item_id"] ? intval($row["item_id"]) : null,
        "isRead" => (bool)$row["is_read"],
        "createdAt" => $row["created_at"]
    ];
}

echo json_encode($messages);

mysqli_stmt_close($stmt);
mysqli_close($conn);