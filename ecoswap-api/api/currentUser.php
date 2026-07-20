<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(200);
    exit;
}

require_once "../config/db.php";

$data = json_decode(file_get_contents("php://input",true));
$token = $data["token"] ?? "";

if(empty($token)){
    echo json_encode([
        "success"=>false,
        "message"=>"Token required"
    ]);
    exit;
}

$stmt = $conn->prepare("
SELECT
    id,
    name,
    email,
    img,
    phone,
    location,
    bio
FROM users
WHERE token=?
");
$stmt->bind_param("s",$token);
$stmt->execute();

$result = $stmt->get_result();

if($result->num_rows==0){
    echo json_encode([
        "success"=>false,
        "message"=>"Invalid token"
    ]);
    exit;
}

$user=$result->fetch_assoc();

echo json_encode([
    "success"=>true,
    "user"=>[
        "id"=>$user["id"],
        "displayName"=>$user["name"],
        "email"=>$user["email"],
        "image"=>$user["img"]
    ]
]);