<?php

header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: POST");

include("../config/db.php");

$title       = $_POST["Title"] ?? "";
$category    = $_POST["Category"] ?? "";
$swap        = $_POST["SwapPerformance"] ?? "";
$location    = $_POST["Location"] ?? "";
$condition   = $_POST["Condition"] ?? "";
$description = $_POST["Description"] ?? "";
$user_id     = $_POST["UserId"] ?? "";

if (
    empty($title) ||
    empty($category) ||
    empty($location) ||
    empty($condition) ||
    empty($description) ||
    empty($user_id)
) {
    echo json_encode([
        "success" => false,
        "message" => "Please fill all required fields."
    ]);
    exit;
}

if (
    !isset($_FILES["Images"]) ||
    count($_FILES["Images"]["name"]) == 0
) {
    echo json_encode([
        "success" => false,
        "message" => "Please upload at least one image."
    ]);
    exit;
}

$prefix = time();
$mainImage = "";
$imageNames = [];

$count = count($_FILES["Images"]["name"]);

for ($i = 0; $i < $count; $i++) {

    if ($_FILES["Images"]["error"][$i] != 0) {
        continue;
    }

    $extension = pathinfo($_FILES["Images"]["name"][$i], PATHINFO_EXTENSION);

    $fileName = $prefix . "_" . $i . "." . $extension;

    move_uploaded_file(
        $_FILES["Images"]["tmp_name"][$i],
        "../uploads/" . $fileName
    );

    $imageNames[] = $fileName;

    if ($i == 0) {
        $mainImage = $fileName;
    }
}

$sql = "INSERT INTO items
(
    user_id,
    title,
    category,
    swap_performance,
    location,
    item_condition,
    description,
    image
)
VALUES
(
    '$user_id',
    '$title',
    '$category',
    '$swap',
    '$location',
    '$condition',
    '$description',
    '$mainImage'
)";

if (!mysqli_query($conn, $sql)) {

    echo json_encode([
        "success" => false,
        "message" => mysqli_error($conn)
    ]);
    exit;
}

$item_id = mysqli_insert_id($conn);

foreach ($imageNames as $img) {

    mysqli_query(
        $conn,
        "INSERT INTO product_images(item_id,image)
         VALUES('$item_id','$img')"
    );
}

echo json_encode([
    "success" => true,
    "message" => "Item added successfully.",
    "item_id" => $item_id
]);