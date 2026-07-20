<?php

header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET");
header("Access-Control-Allow-Headers: Content-Type");

require_once "../config/db.php";

$user_id = intval($_GET["user_id"] ?? 0);

if($user_id <= 0){
    echo json_encode([
        "success"=>false,
        "message"=>"Invalid user id"
    ]);
    exit;
}

$sql = "
SELECT
    c.id,

    CASE
        WHEN c.sender_id = $user_id THEN c.receiver_id
        ELSE c.sender_id
    END AS receiverId,

    u.name,

    (
        SELECT m.message
        FROM messages m
        WHERE m.chat_id = c.id
        ORDER BY m.created_at DESC
        LIMIT 1
    ) AS lastMessage,

    (
        SELECT m.created_at
        FROM messages m
        WHERE m.chat_id = c.id
        ORDER BY m.created_at DESC
        LIMIT 1
    ) AS lastMessageTime,

    (
        SELECT m.item_id
        FROM messages m
        WHERE m.chat_id = c.id
        ORDER BY m.created_at DESC
        LIMIT 1
    ) AS itemId

FROM chats c

JOIN users u
ON u.id =
CASE
    WHEN c.sender_id = $user_id THEN c.receiver_id
    ELSE c.sender_id
END

WHERE
    c.sender_id = $user_id
    OR c.receiver_id = $user_id

ORDER BY
(
    SELECT MAX(m.created_at)
    FROM messages m
    WHERE m.chat_id = c.id
) DESC
";

$result = mysqli_query($conn,$sql);

if(!$result){
    die(mysqli_error($conn));
}

$conversations=[];

while($row=mysqli_fetch_assoc($result)){

    $conversations[]=[
        "id"=>$row["id"],
        "receiverId"=>$row["receiverId"],
        "name"=>$row["name"],
        "lastMessage"=>$row["lastMessage"],
        "lastMessageTime"=>$row["lastMessageTime"],
        "itemId"=>$row["itemId"],
        "messages"=>[]
    ];
}

echo json_encode([
    "success"=>true,
    "conversations"=>$conversations
]);