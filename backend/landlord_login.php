<?php
header("Content-Type: application/json");
require_once "connection.php"; // PDO connection

$data = json_decode(file_get_contents("php://input"), true);

if(!$data || !isset($data['username'], $data['password'])){
    echo json_encode(['success'=>false, 'message'=>'Username and password required']);
    exit;
}

try {
    $stmt = $pdo->prepare("SELECT id, password_hash FROM landload WHERE username=:username");
    $stmt->execute([':username'=>$data['username']]);
    $landlord = $stmt->fetch(PDO::FETCH_ASSOC);

    if(!$landlord || !password_verify($data['password'], $landlord['password_hash'])){
        echo json_encode(['success'=>false, 'message'=>'Invalid username or password']);
        exit;
    }

    echo json_encode(['success'=>true, 'message'=>'Login successful', 'landlord_id'=>$landlord['id']]);
} catch(Exception $e){
    echo json_encode(['success'=>false, 'message'=>$e->getMessage()]);
}
