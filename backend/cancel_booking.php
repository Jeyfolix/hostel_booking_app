<?php
header("Content-Type: application/json");
require_once "connection.php";

$response = ['success' => false, 'message' => ''];

try {
    $input = json_decode(file_get_contents('php://input'), true);
    
    $bookingId = $input['bookingId'] ?? null;
    $reason = $input['reason'] ?? '';
    
    if (!$bookingId) {
        throw new Exception('Booking ID is required');
    }

    // Start transaction
    $pdo->beginTransaction();

    // Get booking details
    $stmt = $pdo->prepare("SELECT * FROM bookings WHERE id = ?");
    $stmt->execute([$bookingId]);
    $booking = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$booking) {
        throw new Exception('Booking not found');
    }

    // Update room availability in hostel
    $hostelStmt = $pdo->prepare("SELECT room_types FROM hostels WHERE id = ?");
    $hostelStmt->execute([$booking['hostel_id']]);
    $hostel = $hostelStmt->fetch(PDO::FETCH_ASSOC);

    if ($hostel) {
        $roomTypes = json_decode($hostel['room_types'], true);
        
        foreach ($roomTypes as &$roomType) {
            if ($roomType['type'] === $booking['room_type']) {
                $roomType['rooms_available']++;
                break;
            }
        }
        
        $updateHostelStmt = $pdo->prepare("UPDATE hostels SET room_types = ? WHERE id = ?");
        $updateHostelStmt->execute([json_encode($roomTypes), $booking['hostel_id']]);
    }

    // Update booking status
    $updateBookingStmt = $pdo->prepare("
        UPDATE bookings 
        SET payment_status = 'cancelled', 
            cancellation_reason = ?,
            cancelled_at = NOW()
        WHERE id = ?
    ");
    
    $updateBookingStmt->execute([$reason, $bookingId]);

    // Update hostel vacancy status if needed
    $checkVacancyStmt = $pdo->prepare("
        SELECT COUNT(*) as available_rooms 
        FROM rooms 
        WHERE hostel_id = ? AND is_occupied = 0
    ");
    $checkVacancyStmt->execute([$booking['hostel_id']]);
    $availableCount = $checkVacancyStmt->fetch(PDO::FETCH_ASSOC)['available_rooms'];

    if ($availableCount > 0) {
        $updateVacancyStmt = $pdo->prepare("
            UPDATE hostels SET vacancy_status = 'Vacant' WHERE id = ?
        ");
        $updateVacancyStmt->execute([$booking['hostel_id']]);
    }

    $pdo->commit();

    $response['success'] = true;
    $response['message'] = 'Booking cancelled successfully';

} catch (Exception $e) {
    $pdo->rollBack();
    $response['message'] = $e->getMessage();
}

echo json_encode($response);
?>
