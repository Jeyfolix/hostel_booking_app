<?php
header("Content-Type: application/json");
require_once "connection.php";

try {
    $stmt = $pdo->query("
        SELECT b.*, h.name as hostel_name, h.location 
        FROM bookings b 
        JOIN hostels h ON b.hostel_id = h.id 
        ORDER BY b.booking_date DESC
    ");
    $bookings = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        "success" => true,
        "bookings" => $bookings,
        "total_bookings" => count($bookings)
    ]);

} catch (Exception $e) {
    echo json_encode([
        "success" => false,
        "message" => $e->getMessage()
    ]);
}
?>
