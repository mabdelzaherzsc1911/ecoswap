<?php

header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");

require_once("../config/db.php");

$user_id = intval($_GET["user_id"] ?? 0);

if($user_id <=0){
    echo json_encode([
        "success"=>false,
        "message"=>"Invalid user"
    ]);
    exit;
}

$sql="SELECT
id,
type,
title,
message,
link,
created_at
FROM notifications
WHERE user_id=?
ORDER BY created_at DESC";

$stmt=$conn->prepare($sql);
$stmt->bind_param("i",$user_id);
$stmt->execute();

$result=$stmt->get_result();

$data=[];

while($row=$result->fetch_assoc()){
    $data[]=[
        "id"=>$row["id"],
        "type"=>$row["type"],
        "title"=>$row["title"],
        "message"=>$row["message"],
        "link"=>$row["link"],
        "date"=>$row["created_at"]
    ];
}

echo json_encode([
    "success"=>true,
    "notifications"=>$data
]);