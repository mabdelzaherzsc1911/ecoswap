<?php

header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");

include("../config/db.php");

if (!isset($_GET["id"])) {
    echo json_encode([
        "success" => false,
        "message" => "User id is required"
    ]);
    exit;
}

$id = intval($_GET["id"]);

$stmt = mysqli_prepare($conn,"
SELECT
id,
name,
email,
img,
role
FROM users
WHERE id=?
LIMIT 1
");

mysqli_stmt_bind_param($stmt,"i",$id);
mysqli_stmt_execute($stmt);

$result = mysqli_stmt_get_result($stmt);

if(mysqli_num_rows($result)==0){

    echo json_encode([
        "success"=>false,
        "message"=>"User not found"
    ]);
    exit;
}

$user=mysqli_fetch_assoc($result);

$user["img"]="http://localhost/ecoswap-api/uploads/".$user["img"];

echo json_encode([
    "success"=>true,
    "user"=>$user
]);