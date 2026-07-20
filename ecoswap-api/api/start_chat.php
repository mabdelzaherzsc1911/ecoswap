<?php

header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");

include("../config/db.php");

$sender=$_POST["sender_id"];
$receiver=$_POST["receiver_id"];

$stmt=mysqli_prepare($conn,"
SELECT id
FROM chats

WHERE

(sender_id=? AND receiver_id=?)

OR

(sender_id=? AND receiver_id=?)

LIMIT 1
");

mysqli_stmt_bind_param(
$stmt,
"iiii",
$sender,
$receiver,
$receiver,
$sender
);

mysqli_stmt_execute($stmt);

$result=mysqli_stmt_get_result($stmt);

if(mysqli_num_rows($result)>0){

    echo json_encode(mysqli_fetch_assoc($result));

    exit;
}

$stmt=mysqli_prepare($conn,"
INSERT INTO chats(sender_id,receiver_id)

VALUES(?,?)
");

mysqli_stmt_bind_param($stmt,"ii",$sender,$receiver);

mysqli_stmt_execute($stmt);

echo json_encode([
"id"=>mysqli_insert_id($conn)
]);