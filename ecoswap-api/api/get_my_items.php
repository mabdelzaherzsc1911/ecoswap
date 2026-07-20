<?php

header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");

include("../config/db.php");

$userId = intval($_GET["user_id"]);

$sql = "
SELECT
    items.id,
    items.title,
    items.category,
    items.swap_performance,
    items.location,
    items.item_condition,
    items.description,
    items.image,
    users.name AS ownerName,
    users.id AS ownerId

FROM items

INNER JOIN users
ON users.id = items.user_id

WHERE items.user_id = $userId
";

$result = mysqli_query($conn, $sql);

$items = [];

while ($row = mysqli_fetch_assoc($result)) {

    $row["image"] =
        "http://localhost/ecoswap-api/uploads/" .
        $row["image"];

    $items[] = $row;
}
echo json_encode($items);