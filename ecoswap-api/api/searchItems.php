<?php

header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET");
header("Access-Control-Allow-Headers: Content-Type");

require_once "../config/db.php";

$search = trim($_GET["search"] ?? "");

$sql = "
SELECT *
FROM items
WHERE status = 'Available'
AND (
    title LIKE ?
    OR category LIKE ?
    OR description LIKE ?
    OR location LIKE ?
)
ORDER BY created_at DESC
";

$stmt = $conn->prepare($sql);

$term = "%{$search}%";

$stmt->bind_param(
    "ssss",
    $term,
    $term,
    $term,
    $term
);

$stmt->execute();

$result = $stmt->get_result();

$products = [];

while ($row = $result->fetch_assoc()) {

    $products[] = [
        "id" => $row["id"],
        "title" => $row["title"],
        "category" => $row["category"],
        "description" => $row["description"],
        "location" => $row["location"],
        "condition" => $row["item_condition"],
        "image" => $row["image"],
        "swap_performance" => $row["swap_performance"],
    ];
}

echo json_encode([
    "success" => true,
    "products" => $products,
    "count" => count($products)
]);

$stmt->close();
$conn->close();