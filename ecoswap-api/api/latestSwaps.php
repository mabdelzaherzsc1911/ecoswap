<?php

header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");

require_once "../config/db.php";


$sql = "
SELECT 
    id,
    title,
    image,
    created_at

FROM swaps

ORDER BY created_at DESC

LIMIT 10
";


$result = $conn->query($sql);


$swaps = [];


while($row = $result->fetch_assoc()){

    $swaps[] = [
        "id" => $row["id"],
        "title" => $row["title"],
        "image" => $row["image"],
        "time" => $row["created_at"]
    ];

}


echo json_encode($swaps);

?>