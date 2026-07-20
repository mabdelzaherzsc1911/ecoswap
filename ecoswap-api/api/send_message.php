<?php

header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type");

require_once "../config/db.php";

// Read JSON body
$data = json_decode(file_get_contents("php://input"), true);

$sender_id   = intval($data["sender_id"] ?? 0);
$receiver_id = intval($data["receiver_id"] ?? 0);
$item_id     = isset($data["item_id"]) && $data["item_id"] !== null
    ? intval($data["item_id"])
    : null;
$message = trim($data["message"] ?? "");

// Validate
if ($sender_id <= 0 || $receiver_id <= 0 || $message === "") {
    echo json_encode([
        "success" => false,
        "message" => "Missing data"
    ]);
    exit;
}

// Find existing chat
$sql = "
SELECT id
FROM chats
WHERE
(sender_id=? AND receiver_id=?)
OR
(sender_id=? AND receiver_id=?)
LIMIT 1
";

$stmt = mysqli_prepare($conn, $sql);

if (!$stmt) {
    echo json_encode([
        "success" => false,
        "message" => mysqli_error($conn)
    ]);
    exit;
}

mysqli_stmt_bind_param(
    $stmt,
    "iiii",
    $sender_id,
    $receiver_id,
    $receiver_id,
    $sender_id
);

mysqli_stmt_execute($stmt);

$result = mysqli_stmt_get_result($stmt);

if (mysqli_num_rows($result) > 0) {

    $chat = mysqli_fetch_assoc($result);
    $chat_id = $chat["id"];

} else {

    $stmt = mysqli_prepare(
        $conn,
        "INSERT INTO chats(sender_id, receiver_id)
         VALUES(?, ?)"
    );

    if (!$stmt) {
        echo json_encode([
            "success" => false,
            "message" => mysqli_error($conn)
        ]);
        exit;
    }

    mysqli_stmt_bind_param(
        $stmt,
        "ii",
        $sender_id,
        $receiver_id
    );

    if (!mysqli_stmt_execute($stmt)) {
        echo json_encode([
            "success" => false,
            "message" => mysqli_stmt_error($stmt)
        ]);
        exit;
    }

    $chat_id = mysqli_insert_id($conn);
}

// Insert message
$stmt = mysqli_prepare(
    $conn,
    "INSERT INTO messages(chat_id, sender_id, item_id, message)
     VALUES(?, ?, ?, ?)"
);

if (!$stmt) {
    echo json_encode([
        "success" => false,
        "message" => mysqli_error($conn)
    ]);
    exit;
}

mysqli_stmt_bind_param(
    $stmt,
    "iiis",
    $chat_id,
    $sender_id,
    $item_id,
    $message
);

if (!mysqli_stmt_execute($stmt)) {
    echo json_encode([
        "success" => false,
        "message" => mysqli_stmt_error($stmt)
    ]);
    exit;
}
// Get sender name
$userStmt = mysqli_prepare(
    $conn,
    "SELECT name FROM users WHERE id=?"
);

mysqli_stmt_bind_param($userStmt, "i", $sender_id);
mysqli_stmt_execute($userStmt);

$userResult = mysqli_stmt_get_result($userStmt);
$user = mysqli_fetch_assoc($userResult);

$senderName = $user["name"] ?? "Someone";

// Create notification for receiver
$type = "chat";
$title = "New Message";
$notificationMessage = $senderName . " sent you a message";

// افتح المحادثة مع المرسل
$link = "/user-chat/" . $sender_id;

$notifyStmt = mysqli_prepare(
    $conn,
    "INSERT INTO notifications
    (user_id, type, title, message, link, is_read)
    VALUES (?, ?, ?, ?, ?, 0)"
);

mysqli_stmt_bind_param(
    $notifyStmt,
    "issss",
    $receiver_id,
    $type,
    $title,
    $notificationMessage,
    $link
);

mysqli_stmt_execute($notifyStmt);
echo json_encode([
    "success" => true,
    "chat_id" => $chat_id,
    "message" => "Message sent successfully"
]);