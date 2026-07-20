<?php

header("Content-Type: application/json");

require_once("../config/db.php");

$id=intval($_POST["id"] ?? 0);

$stmt=$conn->prepare("DELETE FROM notifications WHERE id=?");
$stmt->bind_param("i",$id);

if($stmt->execute()){
    echo json_encode([
        "success"=>true
    ]);
}else{
    echo json_encode([
        "success"=>false
    ]);
}