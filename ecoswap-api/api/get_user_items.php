<?php

header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");

include("../config/db.php");

if(!isset($_GET["user_id"])){

    echo json_encode([
        "success"=>false,
        "message"=>"User id required"
    ]);
    exit;
}

$userId=intval($_GET["user_id"]);

$stmt=mysqli_prepare($conn,"
SELECT *
FROM items
WHERE user_id=?
ORDER BY created_at DESC
");

mysqli_stmt_bind_param($stmt,"i",$userId);

mysqli_stmt_execute($stmt);

$result=mysqli_stmt_get_result($stmt);

$items=[];

while($row=mysqli_fetch_assoc($result)){

    $row["image"]="http://localhost/ecoswap-api/uploads/".$row["image"];

    $items[]=$row;
}

echo json_encode([
    "success"=>true,
    "items"=>$items
]);