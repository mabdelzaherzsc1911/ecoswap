<?php

header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");

include("../config/db.php");

if (!isset($_GET["id"])) {
    echo json_encode([
        "success" => false,
        "message" => "Item id is required"
    ]);
    exit;
}

$id = intval($_GET["id"]);

/* =========================
   Get Item
========================= */

$stmt = mysqli_prepare($conn,"
SELECT
items.*,
users.name AS ownerName,
users.id AS ownerId,
users.img AS ownerImage
FROM items
INNER JOIN users
ON users.id = items.user_id
WHERE items.id = ?
LIMIT 1
");

mysqli_stmt_bind_param($stmt,"i",$id);
mysqli_stmt_execute($stmt);

$result = mysqli_stmt_get_result($stmt);

if(mysqli_num_rows($result)==0){

    echo json_encode([
        "success"=>false,
        "message"=>"Item not found"
    ]);
    exit;
}

$item = mysqli_fetch_assoc($result);

/* =========================
   Main Image
========================= */

$item["image"] =
    "http://localhost/ecoswap-api/uploads/" . $item["image"];

$item["ownerImage"] =
    "http://localhost/ecoswap-api/uploads/" . $item["ownerImage"];

/* =========================
   Get All Images
========================= */

$item["images"] = [];

$imagesResult = mysqli_query(
    $conn,
    "SELECT image
     FROM product_images
     WHERE item_id = $id
     ORDER BY id ASC"
);

while($img = mysqli_fetch_assoc($imagesResult)){

    $item["images"][] =
        "http://localhost/ecoswap-api/uploads/" . $img["image"];
}

/* إذا لم توجد صور في الجدول الجديد استخدم الصورة الرئيسية */

if(count($item["images"]) == 0){
    $item["images"][] = $item["image"];
}

/* ========================= */

echo json_encode([
    "success" => true,
    "item" => $item
]);