<?php
header("Content-Type: application/json");
require_once "connection.php";

$response = ['success' => false, 'message' => ''];

try {
    $hostelId = $_POST['hostelId'] ?? null;
    
    if (!$hostelId) {
        throw new Exception('Hostel ID is required');
    }

    // Get current hostel data
    $stmt = $pdo->prepare("SELECT * FROM hostels WHERE id = ?");
    $stmt->execute([$hostelId]);
    $currentHostel = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$currentHostel) {
        throw new Exception('Hostel not found');
    }

    // Update basic information
    $updateFields = [];
    $updateValues = [];

    $fields = [
        'name' => $_POST['name'] ?? null,
        'location' => $_POST['location'] ?? null,
        'landlord_name' => $_POST['landlordName'] ?? null,
        'phone_number' => $_POST['phoneNumber'] ?? null,
        'payment_method' => $_POST['paymentMethod'] ?? null,
        'payment_details' => $_POST['paymentDetails'] ?? null,
        'vacancy_status' => $_POST['vacancyStatus'] ?? null
    ];

    foreach ($fields as $field => $value) {
        if ($value !== null) {
            $updateFields[] = "$field = ?";
            $updateValues[] = $value;
        }
    }

    // Update room types if provided
    if (isset($_POST['roomTypes'])) {
        $roomTypes = json_decode($_POST['roomTypes'], true);
        $updateFields[] = "room_types = ?";
        $updateValues[] = json_encode($roomTypes);
    }

    // Handle main image upload
    if (isset($_FILES['mainImage']) && $_FILES['mainImage']['error'] === UPLOAD_ERR_OK) {
        $uploadDir = '../uploads/hostels/' . $currentHostel['name'] . '/';
        if (!is_dir($uploadDir)) {
            mkdir($uploadDir, 0755, true);
        }
        
        $fileName = 'main_' . uniqid() . '_' . basename($_FILES['mainImage']['name']);
        $targetPath = $uploadDir . $fileName;
        
        if (move_uploaded_file($_FILES['mainImage']['tmp_name'], $targetPath)) {
            $updateFields[] = "main_image_path = ?";
            $updateValues[] = str_replace('../', '', $targetPath);
        }
    }

    // Handle additional images
    if (isset($_FILES['additionalImages'])) {
        $uploadDir = '../uploads/hostels/' . $currentHostel['name'] . '/';
        if (!is_dir($uploadDir)) {
            mkdir($uploadDir, 0755, true);
        }

        $additionalImages = [];
        $currentAdditional = $currentHostel['additional_images'] ? json_decode($currentHostel['additional_images'], true) : [];

        // Keep existing images
        $additionalImages = $currentAdditional;

        // Add new images
        foreach ($_FILES['additionalImages']['tmp_name'] as $key => $tmpName) {
            if ($_FILES['additionalImages']['error'][$key] === UPLOAD_ERR_OK) {
                $fileName = 'additional_' . uniqid() . '_' . basename($_FILES['additionalImages']['name'][$key]);
                $targetPath = $uploadDir . $fileName;
                
                if (move_uploaded_file($tmpName, $targetPath)) {
                    $additionalImages[] = str_replace('../', '', $targetPath);
                }
            }
        }

        $updateFields[] = "additional_images = ?";
        $updateValues[] = json_encode($additionalImages);
    }

    // Execute update
    if (!empty($updateFields)) {
        $updateValues[] = $hostelId;
        $sql = "UPDATE hostels SET " . implode(', ', $updateFields) . " WHERE id = ?";
        $stmt = $pdo->prepare($sql);
        $stmt->execute($updateValues);
    }

    $response['success'] = true;
    $response['message'] = 'Hostel updated successfully';

} catch (Exception $e) {
    $response['message'] = $e->getMessage();
}

echo json_encode($response);
?>
