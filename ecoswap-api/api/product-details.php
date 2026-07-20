<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");

require_once "../config/db.php";

$id = intval($_GET["id"] ?? 0);

if ($id <= 0) {
    echo json_encode([
        "success" => false,
        "message" => "Invalid product id"
    ]);
    exit;
}

$stmt = mysqli_prepare($conn,"
SELECT
items.*,
users.id AS ownerUserId,
users.name AS ownerName,
users.img AS ownerImage
FROM items
INNER JOIN users
ON items.user_id = users.id
WHERE items.id = ?
LIMIT 1
");

mysqli_stmt_bind_param($stmt,"i",$id);
mysqli_stmt_execute($stmt);

$result = mysqli_stmt_get_result($stmt);

if(mysqli_num_rows($result)==0){
    echo json_encode([
        "success"=>false,
        "message"=>"Product not found"
    ]);
    exit;
}

$row = mysqli_fetch_assoc($result);

/* جميع الصور */

$images=[];

$imgStmt=mysqli_prepare($conn,"
SELECT image
FROM product_images
WHERE item_id=?
ORDER BY id ASC
");

mysqli_stmt_bind_param($imgStmt,"i",$id);
mysqli_stmt_execute($imgStmt);

$imgResult=mysqli_stmt_get_result($imgStmt);

while($img=mysqli_fetch_assoc($imgResult)){
    $images[]="http://localhost/ecoswap-api/uploads/".$img["image"];
}

if(count($images)==0){
    $images[]="http://localhost/ecoswap-api/uploads/".$row["image"];
}

$product=[
    "id"=>$row["id"],
    "title"=>$row["title"],
    "description"=>$row["description"],
    "category"=>$row["category"],
    "condition"=>$row["item_condition"],
    "swap_performance"=>$row["swap_performance"],
    "location"=>$row["location"],

    "image"=>$images[0],
    "images"=>$images,
    "gallery"=>$images,

    "ownerName"=>$row["ownerName"],
    "ownerUserId"=>$row["ownerUserId"],
    "ownerImage"=>"http://localhost/ecoswap-api/uploads/".$row["ownerImage"]
];

echo json_encode([
    "success"=>true,
    "product"=>$product
]);