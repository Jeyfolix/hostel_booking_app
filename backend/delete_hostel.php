<?php
header("Content-Type: application/json");
require_once "connection.php";

$response = ['success' => false, 'message' => ''];

try {
    $input = json_decode(file_get_contents('php://input'), true);
    
    $hostelId = $input['hostelId'] ?? null;
    $reason = $input['reason'] ?? '';
    
    if (!$hostelId) {
        throw new Exception('Hostel ID is required');
    }

    // Start transaction
    $pdo->beginTransaction();

    // Get hostel details for cleanup
    $stmt = $pdo->prepare("SELECT * FROM hostels WHERE id = ?");
    $stmt->execute([$hostelId]);
    $hostel = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$hostel) {
        throw new Exception('Hostel not found');
    }

    // Delete associated bookings
    $deleteBookingsStmt = $pdo->prepare("DELETE FROM bookings WHERE hostel_id = ?");
    $deleteBookingsStmt->execute([$hostelId]);

    // Delete hostel
    $deleteHostelStmt = $pdo->prepare("DELETE FROM hostels WHERE id = ?");
    $deleteHostelStmt->execute([$hostelId]);

    // Clean up images (optional - you might want to keep them for records)
    // $imageDir = '../uploads/hostels/' . $hostel['name'] . '/';
    // if (is_dir($imageDir)) {
    //     array_map('unlink', glob($imageDir . '*'));
    //     rmdir($imageDir);
    // }

    $pdo->commit();

    $response['success'] = true;
    $response['message'] = 'Hostel deleted successfully';

} catch (Exception $e) {
    $pdo->rollBack();
    $response['message'] = $e->getMessage();
}

echo json_encode($response);
?>
