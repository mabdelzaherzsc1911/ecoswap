<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");

require_once "../config/db.php";

$ids = $_GET["ids"] ?? "";

if ($ids == "") {
    echo json_encode([
        "success" => true,
        "products" => []
    ]);
    exit;
}

$idArray = explode(",", $ids);

$idArray = array_map(function($id){
    global $conn;
    return "'" . $conn->real_escape_string(trim($id)) . "'";
}, $idArray);

$sql = "SELECT * FROM items WHERE id IN (" . implode(",", $idArray) . ")";

$result = $conn->query($sql);

$products = [];

while($row = $result->fetch_assoc()){

    $products[] = [
        "id"=>$row["id"],
        "name"=>$row["title"],
        "description"=>$row["description"],
        "category"=>$row["category"],
        "condition"=>$row["item_condition"],
        "created_at"=>$row["created_at"],
        "location"=>$row["location"],
        "image"=>"http://localhost/ecoswap-api/uploads/".$row["image"]
        
    ];
}

echo json_encode([
    "success"=>true,
    "products"=>$products
]);