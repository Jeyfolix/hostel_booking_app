<?php
header("Content-Type: application/json");

// Return PHP warnings/notices as JSON instead of HTML
set_error_handler(function($errno, $errstr, $errfile, $errline) {
    echo json_encode([
        "success" => false,
        "message" => "PHP ERROR: $errstr",
        "file" => $errfile,
        "line" => $errline
    ]);
    exit;
});

require_once "connection.php";

try {
    $data = json_decode(file_get_contents("php://input"), true);
    if (!$data) {
        throw new Exception("Invalid JSON received");
    }

    // Validate required fields
    $required = ['name', 'location', 'landlordName', 'phone', 'paymentMethod', 'paymentDetails', 'mainImage', 'room_types'];
    foreach ($required as $field) {
        if (empty($data[$field])) {
            throw new Exception("Missing required field: $field");
        }
    }

    // Validate room types
    if (!isset($data['room_types']) || !is_array($data['room_types']) || count($data['room_types']) === 0) {
        throw new Exception("At least one room type must be selected");
    }

    // Debug: Log image counts
    error_log("Additional images received: " . (isset($data['additionalImages']) ? count($data['additionalImages']) : '0'));

    // Validate image counts - with better error message
    if (!isset($data['additionalImages']) || !is_array($data['additionalImages'])) {
        throw new Exception("No additional images received. Please select 10-20 images.");
    }

    $additionalImagesCount = count($data['additionalImages']);
    if ($additionalImagesCount < 10 || $additionalImagesCount > 20) {
        throw new Exception("Please upload between 10 and 20 additional images. You uploaded: " . $additionalImagesCount . " images.");
    }

    // Create sanitized folder name from hostel name
    $hostelFolderName = preg_replace('/[^a-zA-Z0-9_-]/', '_', $data['name']);
    $hostelFolderName = substr($hostelFolderName, 0, 50);
    
    // Base uploads directory
    $baseUploadDir = __DIR__ . "/uploads/";
    if (!file_exists($baseUploadDir)) {
        mkdir($baseUploadDir, 0777, true);
    }
    
    // Hostel-specific directory
    $hostelUploadDir = $baseUploadDir . $hostelFolderName . "/";
    if (!file_exists($hostelUploadDir)) {
        mkdir($hostelUploadDir, 0777, true);
    }

    // Function to save a base64 image and return relative path
    function saveImage($base64Image, $uploadDir, $hostelFolderName, $prefix = "image") {
        if (!preg_match('/^data:image\/(\w+);base64,/', $base64Image, $match)) {
            throw new Exception("Invalid image format");
        }

        $ext = strtolower($match[1]);
        $imageData = explode("base64,", $base64Image)[1];
        $binary = base64_decode($imageData);

        if ($binary === false) {
            throw new Exception("Base64 decode failed");
        }

        $fileName = $prefix . "_" . time() . "_" . rand(1000,9999) . "." . $ext;
        $filePath = $uploadDir . $fileName;

        if (!file_put_contents($filePath, $binary)) {
            throw new Exception("Failed to save image to uploads/");
        }

        return "uploads/" . $hostelFolderName . "/" . $fileName;
    }

    // Save main image
    $mainImagePath = saveImage($data["mainImage"], $hostelUploadDir, $hostelFolderName, "main");

    // Save additional images
    $additionalImagePaths = [];
    foreach ($data["additionalImages"] as $index => $img) {
        $additionalImagePaths[] = saveImage($img, $hostelUploadDir, $hostelFolderName, "additional_" . ($index + 1));
    }

    // Convert additional image paths to JSON string for DB storage
    $additionalImagesJson = json_encode($additionalImagePaths);

    // Convert room types to JSON string for DB storage
    $roomTypesJson = json_encode($data['room_types']);

    // Insert into database - UPDATED FOR ROOM TYPES
    $sql = "INSERT INTO hostels 
            (name, room_types, location, landlord_name, phone_number, payment_method, payment_details, main_image_path, additional_images, vacancy_status)
            VALUES 
            (:name, :room_types, :location, :landlord_name, :phone_number, :payment_method, :payment_details, :main_image_path, :additional_images, :vacancy_status)";

    $stmt = $pdo->prepare($sql);

    $result = $stmt->execute([
        ":name" => $data["name"],
        ":room_types" => $roomTypesJson,
        ":location" => $data["location"],
        ":landlord_name" => $data["landlordName"],
        ":phone_number" => $data["phone"],
        ":payment_method" => $data["paymentMethod"],
        ":payment_details" => $data["paymentDetails"],
        ":main_image_path" => $mainImagePath,
        ":additional_images" => $additionalImagesJson,
        ":vacancy_status" => $data["vacancyStatus"] ?? "Vacant"
    ]);

    if ($result) {
        $hostelId = $pdo->lastInsertId();
        $additionalImagesCount = count($additionalImagePaths);
        $totalImages = $additionalImagesCount + 1; // +1 for main image
        
        echo json_encode([
            "success" => true,
            "message" => "Hostel added successfully",
            "hostel_id" => $hostelId,
            "hostel_folder" => $hostelFolderName,
            "main_image_path" => $mainImagePath,
            "additional_images_count" => $additionalImagesCount,
            "total_images" => $totalImages,
            "room_types" => $data['room_types']
        ]);
    } else {
        throw new Exception("Failed to insert hostel into database");
    }

} catch (Exception $e) {
    error_log("Hostel Addition Error: " . $e->getMessage());
    echo json_encode([
        "success" => false,
        "message" => $e->getMessage()
    ]);
}
?>
