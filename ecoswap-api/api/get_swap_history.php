<?php

header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");

require_once("../config/db.php");

$user_id = intval($_GET["user_id"] ?? 0);

if ($user_id <= 0) {
    echo json_encode([
        "success" => false,
        "message" => "Invalid user id"
    ]);
    exit;
}

$sql = "
SELECT
    s.id,
    s.status,
    s.created_at,

    wanted.id AS wanted_id,
    wanted.title AS wanted_title,

    offered.id AS offered_id,
    offered.title AS offered_title,

    u.name AS owner_name,

    pi.image AS offered_image

FROM swap_requests s

JOIN items wanted
    ON s.wanted_product_id = wanted.id

JOIN items offered
    ON s.offered_product_id = offered.id

JOIN users u
    ON wanted.user_id = u.id

LEFT JOIN (
    SELECT item_id, MIN(image) AS image
    FROM product_images
    GROUP BY item_id
) pi
    ON pi.item_id = offered.id

WHERE s.user_id = ?

ORDER BY s.created_at DESC
";

$stmt = $conn->prepare($sql);
$stmt->bind_param("i", $user_id);
$stmt->execute();

$result = $stmt->get_result();

$data = [];

while ($row = $result->fetch_assoc()) {

    $image = null;

    if (!empty($row["offered_image"])) {
        $image = "uploads/products/" . $row["offered_image"];
    }

    $data[] = [

        "id" => $row["id"],

        "status" => $row["status"],

        "createdAt" => $row["created_at"],

        "targetLabel" => $row["wanted_title"],

        "selectedProduct" => [

            "id" => $row["offered_id"],

            "name" => $row["offered_title"],

            "image" => $image,

            "owner" => [

                "name" => $row["owner_name"]

            ]

        ]

    ];
}

echo json_encode([
    "success" => true,
    "history" => $data
]);