<?php
// db.php
$host = 'localhost';
$db   = 'session2'; // The name of your database
$user = 'root';     // Default XAMPP/WAMP user
$pass = '';         // Default XAMPP password is empty. If using MAMP, try 'root'.
$charset = 'utf8mb4';

$dsn = "mysql:host=$host;dbname=$db;charset=$charset";
$options = [
    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES   => false,
];

try {
    $pdo = new PDO($dsn, $user, $pass, $options);
} catch (\PDOException $e) {
    // If connection fails, show error
    die("Database Connection Failed: " . $e->getMessage());
}
?>