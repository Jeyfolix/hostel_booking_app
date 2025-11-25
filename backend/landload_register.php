<?php
header("Content-Type: application/json");
set_error_handler(function($errno, $errstr, $errfile, $errline){
    echo json_encode(['success'=>false,'message'=>"PHP ERROR: $errstr in $errfile:$errline"]);
    exit;
});

require_once "connection.php"; // your PDO connection file

try {
    $data = json_decode(file_get_contents("php://input"), true);
    if(!$data) throw new Exception("Invalid JSON data");

    // Hash password
    $passwordHash = password_hash($data['password'], PASSWORD_BCRYPT);

    // Convert room types array to JSON
    $roomTypesJson = json_encode($data['roomTypes']);

    // Insert into database (table: landload)
    $sql = "INSERT INTO landload 
        (landlord_name, hostel_name, room_types, location, price_bed_seater, price_single_room, price_spacious_room, rooms_available, username, password_hash, payment_method, paybill_number, account_number, till_number)
        VALUES
        (:landlord_name, :hostel_name, :room_types, :location, :price_bed_seater, :price_single_room, :price_spacious_room, :rooms_available, :username, :password_hash, :payment_method, :paybill_number, :account_number, :till_number)";

    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        ':landlord_name' => $data['landlordName'],
        ':hostel_name' => $data['hostelName'],
        ':room_types' => $roomTypesJson,
        ':location' => $data['location'],
        ':price_bed_seater' => $data['priceBedSeater'],
        ':price_single_room' => $data['priceSingleRoom'],
        ':price_spacious_room' => $data['priceSpaciousRoom'],
        ':rooms_available' => $data['roomsAvailable'],
        ':username' => $data['username'],
        ':password_hash' => $passwordHash,
        ':payment_method' => $data['paymentMethod'],
        ':paybill_number' => $data['paybillNumber'],
        ':account_number' => $data['accountNumber'],
        ':till_number' => $data['tillNumber']
    ]);

    echo json_encode(['success'=>true, 'message'=>'Hostel registered successfully!']);

} catch(Exception $e){
    echo json_encode(['success'=>false, 'message'=>$e->getMessage()]);
}
