<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
require_once "../config/db.php";
$sql = "SELECT id, name, img FROM categories";$result = $conn->query($sql);
$categories = [];
while ($row = $result->fetch_assoc()) {
    $categories[] = [
        "id"=>$row["id"],
        "name"=>$row["name"],
                "image" => "http://localhost/ecoswap-api/uploads/categories/" . $row["img"]

    ];
}
    echo json_encode([
    "success"=>true,
    "categories"=>$categories
]);