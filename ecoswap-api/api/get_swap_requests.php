<?php

header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");

include("../config/db.php");

$userId = $_GET["user_id"];

$sql = "
SELECT
    sr.id,
    sr.user_id,
    sr.status,
    sr.created_at,

    wanted.id AS wanted_product_id,
    wanted.title AS wanted_title,
    wanted.image AS wanted_image,

    offered.id AS offered_product_id,
    offered.title AS offered_title,
    offered.image AS offered_image,

    u.name AS requester_name

FROM swap_requests sr

INNER JOIN items wanted
    ON sr.wanted_product_id = wanted.id

INNER JOIN items offered
    ON sr.offered_product_id = offered.id

INNER JOIN users u
    ON sr.user_id = u.id

WHERE wanted.user_id = '$userId'

ORDER BY sr.created_at DESC
";

$result = mysqli_query($conn,$sql);

$data=[];

while($row=mysqli_fetch_assoc($result)){
    $data[]=$row;
}

echo json_encode($data);