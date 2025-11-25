<?php
header("Content-Type: application/json");
require_once "connection.php";

$response = ['success' => false, 'message' => ''];

try {
    // Get JSON input
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!$input) {
        throw new Exception('Invalid input data');
    }

    // Validate required fields
    $required = ['hostelId', 'studentName', 'yearOfStudy', 'periodOfStay', 'roomType', 'price'];
    foreach ($required as $field) {
        if (empty($input[$field])) {
            throw new Exception("Missing required field: $field");
        }
    }

    $hostelId = intval($input['hostelId']);
    $studentName = trim($input['studentName']);
    $yearOfStudy = intval($input['yearOfStudy']);
    $periodOfStay = $input['periodOfStay'];
    $roomType = $input['roomType'];
    $price = floatval($input['price']);

    // Validate data
    if (strlen($studentName) < 2) {
        throw new Exception('Student name must be at least 2 characters long');
    }

    if ($yearOfStudy < 1 || $yearOfStudy > 5) {
        throw new Exception('Invalid year of study');
    }

    // Start transaction
    $pdo->beginTransaction();

    // Get current hostel data
    $stmt = $pdo->prepare("SELECT * FROM hostels WHERE id = ?");
    $stmt->execute([$hostelId]);
    $hostel = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$hostel) {
        throw new Exception('Hostel not found');
    }

    // Decode room types
    $roomTypes = $hostel['room_types'] ? json_decode($hostel['room_types'], true) : [];

    // Find the selected room type and check availability
    $selectedRoomIndex = -1;
    $roomAvailable = false;

    foreach ($roomTypes as $index => $room) {
        if ($room['type'] === $roomType) {
            $selectedRoomIndex = $index;
            if ($room['rooms_available'] > 0) {
                $roomAvailable = true;
                // Decrease available rooms count
                $roomTypes[$index]['rooms_available']--;
            }
            break;
        }
    }

    if ($selectedRoomIndex === -1) {
        throw new Exception('Selected room type not found');
    }

    if (!$roomAvailable) {
        throw new Exception('No available rooms of this type. Please select another room type.');
    }

    // Generate unique booking reference
    $bookingReference = generateBookingReference();
    
    // Create booking record
    $bookingStmt = $pdo->prepare("
        INSERT INTO bookings 
        (hostel_id, student_name, year_of_study, period_of_stay, room_type, price, booking_reference, status) 
        VALUES (?, ?, ?, ?, ?, ?, ?, 'confirmed')
    ");
    
    $bookingStmt->execute([
        $hostelId,
        $studentName,
        $yearOfStudy,
        $periodOfStay,
        $roomType,
        $price,
        $bookingReference
    ]);

    $bookingId = $pdo->lastInsertId();

    // Update hostel room types with decreased availability
    $updateStmt = $pdo->prepare("UPDATE hostels SET room_types = ? WHERE id = ?");
    $updateStmt->execute([json_encode($roomTypes), $hostelId]);

    // Check if hostel is now fully booked
    $totalAvailableRooms = 0;
    foreach ($roomTypes as $room) {
        $totalAvailableRooms += $room['rooms_available'];
    }

    // Update vacancy status
    $vacancyStatus = $totalAvailableRooms > 0 ? 'Vacant' : 'Fully Booked';
    $statusStmt = $pdo->prepare("UPDATE hostels SET vacancy_status = ? WHERE id = ?");
    $statusStmt->execute([$vacancyStatus, $hostelId]);

    // Commit transaction
    $pdo->commit();

    $response['success'] = true;
    $response['message'] = 'Booking successful!';
    $response['bookingId'] = $bookingId;
    $response['bookingReference'] = $bookingReference;
    $response['roomType'] = $roomType;
    $response['price'] = $price;
    $response['hostelName'] = $hostel['name'];

} catch (Exception $e) {
    $pdo->rollBack();
    $response['message'] = $e->getMessage();
} catch (PDOException $e) {
    $pdo->rollBack();
    $response['message'] = 'Database error: ' . $e->getMessage();
}

// Function to generate unique booking reference
function generateBookingReference() {
    $characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    $reference = 'BK';
    
    for ($i = 0; $i < 6; $i++) {
        $reference .= $characters[rand(0, strlen($characters) - 1)];
    }
    
    return $reference;
}

echo json_encode($response);
?>
