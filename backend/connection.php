<?php
// Use environment variables for secure database connection
$host     = getenv('DB_HOST');      // e.g., "your-mysql-host"
$dbname   = getenv('DB_NAME');      // e.g., "hostel_booking"
$username = getenv('DB_USER');      // e.g., your MySQL username
$password = getenv('DB_PASS');      // e.g., your MySQL password

try {
    $pdo = new PDO(
        "mysql:host=$host;dbname=$dbname;charset=utf8mb4",
        $username,
        $password,
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION
        ]
    );
} catch (PDOException $e) {
    die(json_encode([
        "status" => "error",
        "message" => "Database connection failed: " . $e->getMessage()
    ]));
}
?>
