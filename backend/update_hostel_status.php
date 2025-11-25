<?php
header("Content-Type: application/json");
require_once "connection.php";

$response = ['success' => false, 'message' => ''];

try {
    $input = json_decode(file_get_contents('php://input'), true);
    
    $hostelId = $input['hostelId'] ?? null;
    $vacancyStatus = $input['vacancyStatus'] ?? '';
    
    if (!$hostelId) {
        throw new Exception('Hostel ID is required');
    }

    $stmt = $pdo->prepare("UPDATE hostels SET vacancy_status = ? WHERE id = ?");
    $stmt->execute([$vacancyStatus, $hostelId]);

    $response['success'] = true;
    $response['message'] = 'Hostel status updated successfully';

} catch (Exception $e) {
    $response['message'] = $e->getMessage();
}

echo json_encode($response);
?>
