<?php

header("Content-Type: application/json");
header("Access-Control-Allow-Origin:*");

require_once "../config/db.php";

$user_id = intval($_GET["user_id"] ?? 0);

if ($user_id <= 0) {
    echo json_encode([
        "success" => false,
        "message" => "Invalid user"
    ]);
    exit;
}

$sql = "
SELECT

sr.id,
sr.status,

u.id AS requester_id,
u.name AS requester_name,

wanted.id AS wanted_id,
wanted.title AS wanted_title,
wanted.image AS wanted_image,

offered.id AS offered_id,
offered.title AS offered_title,
offered.image AS offered_image

FROM swap_requests sr

INNER JOIN items wanted
ON wanted.id = sr.wanted_product_id

INNER JOIN items offered
ON offered.id = sr.offered_product_id

INNER JOIN users u
ON u.id = offered.user_id

WHERE wanted.user_id = ?

ORDER BY sr.created_at DESC
";

$stmt = $conn->prepare($sql);
$stmt->bind_param("i", $user_id);
$stmt->execute();

$result = $stmt->get_result();

$rows = [];

while ($row = $result->fetch_assoc()) {

    $rows[] = [

        "id" => $row["id"],
        "status" => $row["status"],

        "requesterId" => $row["requester_id"],
        "requesterName" => $row["requester_name"],

        "swapProduct" => [
            "id" => $row["wanted_id"],
            "name" => $row["wanted_title"],
            "image" => $row["wanted_image"],
            "ownerName" => "You"
        ],

        "selectedProduct" => [
            "id" => $row["offered_id"],
            "name" => $row["offered_title"],
            "image" => $row["offered_image"]
        ],

        "apiIncoming" => true

    ];
}

echo json_encode([
    "success" => true,
    "data" => $rows
]);