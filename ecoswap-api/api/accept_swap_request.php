<?php

header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");

require_once "../config/db.php";

$id = intval($_POST["id"] ?? 0);

if ($id <= 0) {
    echo json_encode([
        "success" => false,
        "message" => "Invalid swap id"
    ]);
    exit;
}

$conn->begin_transaction();

try {

    // Get swap request + users
    $stmt = $conn->prepare("
        SELECT
            sr.user_id AS requester_id,
            sr.wanted_product_id,
            sr.offered_product_id,
            i.user_id AS owner_id
        FROM swap_requests sr
        JOIN items i
            ON sr.wanted_product_id = i.id
        WHERE sr.id = ?
    ");

    $stmt->bind_param("i", $id);
    $stmt->execute();

    $result = $stmt->get_result();

    if ($result->num_rows == 0) {
        throw new Exception("Swap request not found");
    }

    $swap = $result->fetch_assoc();

    $requesterId = $swap["requester_id"];
    $ownerId     = $swap["owner_id"];

    $wantedId    = $swap["wanted_product_id"];
    $offeredId   = $swap["offered_product_id"];


    // Get products information
    $stmt = $conn->prepare("
        SELECT
            i1.title AS offered_title,
            i2.title AS wanted_title,
            i1.image AS swap_image
        FROM items i1
        JOIN items i2
        WHERE i1.id = ?
        AND i2.id = ?
    ");

    $stmt->bind_param(
        "ii",
        $offeredId,
        $wantedId
    );

    $stmt->execute();

    $swapItems = $stmt->get_result()->fetch_assoc();

    if (!$swapItems) {
        throw new Exception("Products not found");
    }


    // Accept request
    $stmt = $conn->prepare("
        UPDATE swap_requests
        SET status='Accepted'
        WHERE id=?
    ");

    $stmt->bind_param("i", $id);
    $stmt->execute();


    // Make both items unavailable
    $stmt = $conn->prepare("
        UPDATE items
        SET status='Unavailable'
        WHERE id IN (?,?)
    ");

    $stmt->bind_param(
        "ii",
        $wantedId,
        $offeredId
    );

    $stmt->execute();


    // Cancel all other pending requests
    $stmt = $conn->prepare("
        UPDATE swap_requests
        SET status='Cancelled'
        WHERE status='Pending'
        AND id <> ?
        AND (
            wanted_product_id IN (?,?)
            OR offered_product_id IN (?,?)
        )
    ");

    $stmt->bind_param(
        "iiiii",
        $id,
        $wantedId,
        $offeredId,
        $wantedId,
        $offeredId
    );

    $stmt->execute();


    // Insert into Latest Swaps
    $title =
        $swapItems["offered_title"] .
        " swapped for " .
        $swapItems["wanted_title"];

    $image = $swapItems["swap_image"];

    $stmt = $conn->prepare("
        INSERT INTO swaps
        (
            title,
            image
        )
        VALUES
        (
            ?,
            ?
        )
    ");

    $stmt->bind_param(
        "ss",
        $title,
        $image
    );

    $stmt->execute();


    // Insert into Successful Swaps
    $stmt = $conn->prepare("
        INSERT INTO successful_swaps
        (
            requester_id,
            owner_id,
            offered_product_id,
            wanted_product_id
        )
        VALUES
        (
            ?, ?, ?, ?
        )
    ");

    $stmt->bind_param(
        "iiii",
        $requesterId,
        $ownerId,
        $offeredId,
        $wantedId
    );

    $stmt->execute();


    $conn->commit();

    echo json_encode([
        "success" => true,
        "message" => "Swap accepted successfully."
    ]);

} catch (Exception $e) {

    $conn->rollback();

    echo json_encode([
        "success" => false,
        "message" => $e->getMessage()
    ]);
}
?>