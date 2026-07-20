<?php

header("Content-Type: application/json");
header("Access-Control-Allow-Origin:*");

require_once "../config/db.php";

$id = intval($_POST["id"]);

mysqli_query(
    $conn,
    "UPDATE swap_requests
     SET status='declined'
     WHERE id=$id"
);

echo json_encode([
    "success"=>true
]);