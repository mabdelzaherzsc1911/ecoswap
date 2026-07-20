<?php

header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");

require_once "../config/db.php";

$sql = "SELECT * FROM items";

if (isset($_GET["category"])) {
    $category = $conn->real_escape_string($_GET["category"]);
    $sql .= " WHERE category='$category'";
}

$sql .= " ORDER BY created_at DESC";

$result = $conn->query($sql);

$products = [];

while($row = $result->fetch_assoc()){

    $products[] = [
        "id"=>$row["id"],
        "name"=>$row["title"],
        "description"=>$row["description"],
        "category"=>$row["category"],
        "condition"=>$row["item_condition"],
        "location"=>$row["location"],
        "image"=>"http://localhost/ecoswap-api/uploads/".$row["image"]
    ];
}

echo json_encode([
    "success"=>true,
    "products"=>$products
]);