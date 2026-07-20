<?php

header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type");

include("../config/db.php");

$id = intval($_POST["id"] ?? 0);

$title = mysqli_real_escape_string($conn, $_POST["title"] ?? "");
$category = mysqli_real_escape_string($conn, $_POST["category"] ?? "");
$swap = mysqli_real_escape_string($conn, $_POST["swapPerformance"] ?? "");
$location = mysqli_real_escape_string($conn, $_POST["location"] ?? "");
$condition = mysqli_real_escape_string($conn, $_POST["condition"] ?? "");
$description = mysqli_real_escape_string($conn, $_POST["description"] ?? "");

if ($id == 0) {
    echo json_encode([
        "success" => false,
        "message" => "Invalid item id"
    ]);
    exit;
}

$imageName = "";

if (
    isset($_FILES["image"]) &&
    $_FILES["image"]["error"] == 0
) {

    $imageName = time() . basename($_FILES["image"]["name"]);

    move_uploaded_file(
        $_FILES["image"]["tmp_name"],
        "../uploads/" . $imageName
    );

    $sql = "
    UPDATE items
    SET
        title='$title',
        category='$category',
        swap_performance='$swap',
        location='$location',
        item_condition='$condition',
        description='$description',
        image='$imageName'
    WHERE id=$id
    ";

} else {

    $sql = "
    UPDATE items
    SET
        title='$title',
        category='$category',
        swap_performance='$swap',
        location='$location',
        item_condition='$condition',
        description='$description'
    WHERE id=$id
    ";
}

if (mysqli_query($conn, $sql)) {

    echo json_encode([
        "success" => true,
        "message" => "Item updated successfully"
    ]);

} else {

    echo json_encode([
        "success" => false,
        "message" => mysqli_error($conn)
    ]);
}