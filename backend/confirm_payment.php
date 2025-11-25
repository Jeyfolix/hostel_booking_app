<?php
header("Content-Type: application/json");
require_once "connection.php";

$response = ['success' => false, 'message' => ''];

try {
    $bookingId = $_POST['bookingId'] ?? null;
    $paymentMethod = $_POST['paymentMethod'] ?? '';
    
    if (!$bookingId) {
        throw new Exception('Booking ID is required');
    }

    // Handle file upload if provided
    $paymentProofPath = null;
    if (isset($_FILES['paymentProof']) && $_FILES['paymentProof']['error'] === UPLOAD_ERR_OK) {
        $uploadDir = '../uploads/payments/';
        if (!is_dir($uploadDir)) {
            mkdir($uploadDir, 0755, true);
        }
        
        $fileName = uniqid() . '_' . basename($_FILES['paymentProof']['name']);
        $targetPath = $uploadDir . $fileName;
        
        if (move_uploaded_file($_FILES['paymentProof']['tmp_name'], $targetPath)) {
            $paymentProofPath = $targetPath;
        }
    }

    // Update booking payment status
    $stmt = $pdo->prepare("
        UPDATE bookings 
        SET payment_status = 'paid', 
            payment_method = ?,
            payment_proof = ?,
            payment_date = NOW()
        WHERE id = ?
    ");
    
    $stmt->execute([$paymentMethod, $paymentProofPath, $bookingId]);

    $response['success'] = true;
    $response['message'] = 'Payment confirmed successfully';

} catch (Exception $e) {
    $response['message'] = $e->getMessage();
}

echo json_encode($response);
?>
