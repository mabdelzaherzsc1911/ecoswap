<?php

header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");

include("../config/db.php");

$sql = "
SELECT
    items.*,
    users.name AS ownerName,
    users.id AS ownerId,
    users.img AS ownerImage
FROM items
INNER JOIN users
ON users.id = items.user_id
WHERE items.status = 'Available'
ORDER BY items.created_at DESC
";

$result = mysqli_query($conn, $sql);

$items = [];

while ($row = mysqli_fetch_assoc($result)) {

    // الصورة الرئيسية
    $row["image"] =
        "http://localhost/ecoswap-api/uploads/" . $row["image"];

    // صورة المالك
    $row["ownerImage"] =
        "http://localhost/ecoswap-api/uploads/" . $row["ownerImage"];

    // جميع الصور
    $row["images"] = [];

    $itemId = $row["id"];

    $imagesResult = mysqli_query(
        $conn,
        "SELECT image
         FROM product_images
         WHERE item_id = $itemId
         ORDER BY id ASC"
    );

    while ($img = mysqli_fetch_assoc($imagesResult)) {
        $row["images"][] =
            "http://localhost/ecoswap-api/uploads/" . $img["image"];
    }

    // إذا لا توجد صور إضافية
    if (count($row["images"]) == 0) {
        $row["images"][] = $row["image"];
    }

    $items[] = $row;
}

echo json_encode($items);