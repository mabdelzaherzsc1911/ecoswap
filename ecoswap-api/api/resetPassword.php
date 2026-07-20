<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type");

require_once "../config/db.php";

$data=json_decode(file_get_contents("php://input"),true);

$token=$data["token"]??"";
$password=$data["password"]??"";

if(empty($token)||empty($password)){
    echo json_encode([
        "success"=>false,
        "message"=>"Missing data"
    ]);
    exit;
}

$hash=password_hash($password,PASSWORD_DEFAULT);

$stmt=$conn->prepare("UPDATE users SET password=?, reset_token=NULL WHERE reset_token=?");
$stmt->bind_param("ss",$hash,$token);

if($stmt->execute() && $stmt->affected_rows>0){

    echo json_encode([
        "success"=>true,
        "message"=>"Password updated"
    ]);

}else{

    echo json_encode([
        "success"=>false,
        "message"=>"Invalid token"
    ]);

}