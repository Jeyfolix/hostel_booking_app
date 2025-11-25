<?php
header("Content-Type: application/json");
require_once "connection.php";

try {
    $stmt = $pdo->query("SELECT * FROM hostels ORDER BY id DESC");
    $hostels = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Process each hostel
    foreach ($hostels as &$hostel) {
        // Decode room_types JSON
        $hostel['room_types'] = $hostel['room_types'] 
            ? json_decode($hostel['room_types'], true) 
            : [];
        
        // Decode additional_images JSON
        $hostel['additional_images'] = $hostel['additional_images'] 
            ? json_decode($hostel['additional_images'], true) 
            : [];
        
        // Calculate total rooms and price range for convenience
        $hostel['total_rooms'] = 0;
        $hostel['min_price'] = PHP_FLOAT_MAX;
        $hostel['max_price'] = 0;
        
        foreach ($hostel['room_types'] as $roomType) {
            $hostel['total_rooms'] += $roomType['rooms_available'];
            $hostel['min_price'] = min($hostel['min_price'], $roomType['price_per_semester']);
            $hostel['max_price'] = max($hostel['max_price'], $roomType['price_per_semester']);
        }
        
        if ($hostel['min_price'] === PHP_FLOAT_MAX) {
            $hostel['min_price'] = 0;
        }
        
        // Create an array with ALL images (main + additional)
        $hostel['all_images'] = [];
        
        // Add main image first
        if (!empty($hostel['main_image_path'])) {
            $hostel['all_images'][] = [
                'path' => $hostel['main_image_path'],
                'type' => 'main',
                'filename' => basename($hostel['main_image_path'])
            ];
        }
        
        // Add additional images
        foreach ($hostel['additional_images'] as $index => $imagePath) {
            $hostel['all_images'][] = [
                'path' => $imagePath,
                'type' => 'additional',
                'index' => $index + 1,
                'filename' => basename($imagePath)
            ];
        }
        
        // Add total images count for easy access
        $hostel['total_images'] = count($hostel['all_images']);
        
        // Extract hostel folder name from image paths for grouping
        if (!empty($hostel['main_image_path'])) {
            $pathParts = explode('/', $hostel['main_image_path']);
            if (count($pathParts) >= 2) {
                $hostel['folder_name'] = $pathParts[1];
            }
        }
    }

    echo json_encode([
        "success" => true,
        "hostels" => $hostels,
        "total_hostels" => count($hostels)
    ]);

} catch (Exception $e) {
    echo json_encode([
        "success" => false,
        "message" => $e->getMessage()
    ]);
}
?>
