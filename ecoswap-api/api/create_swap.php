<?php

header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");

include("../config/db.php");

$data = json_decode(file_get_contents("php://input"), true);

$user_id = intval($data["user_id"]);
$wanted = intval($data["wanted_product_id"]);
$offered = intval($data["offered_product_id"]);

/* إنشاء طلب Swap */

$sql = "INSERT INTO swap_requests
(user_id,wanted_product_id,offered_product_id)
VALUES
($user_id,$wanted,$offered)";

if(mysqli_query($conn,$sql)){

    // الحصول على اسم المرسل
    $userQuery = mysqli_query($conn,
        "SELECT name FROM users WHERE id=$user_id");

    $user = mysqli_fetch_assoc($userQuery);

    $senderName = $user["name"];

    // الحصول على صاحب المنتج المطلوب
    $ownerQuery = mysqli_query($conn,
        "SELECT user_id,title
        FROM items
        WHERE id=$wanted");

    $owner = mysqli_fetch_assoc($ownerQuery);

    if($owner){

        $receiver_id = $owner["user_id"];

        $itemTitle = $owner["title"];

        $type = "swap-incoming";

        $title = "New Swap Request";

        $message = $senderName .
            " wants to swap for your item \"" .
            $itemTitle . "\"";

        $link = "/requests";

        mysqli_query($conn,"
        INSERT INTO notifications
        (user_id,type,title,message,link,is_read)
        VALUES
        (
            '$receiver_id',
            '$type',
            '$title',
            '$message',
            '$link',
            0
        )");
    }

    echo json_encode([
        "success"=>true
    ]);

}else{

    echo json_encode([
        "success"=>false,
        "message"=>mysqli_error($conn)
    ]);
}