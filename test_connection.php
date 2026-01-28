<?php
// test_connection.php
require 'db.php';

echo "<h2>Database Connection Test</h2>";

// 1. Test Connection
try {
    echo "✅ Connected to database successfully!<br>";
} catch (Exception $e) {
    die("❌ Connection Failed. Check db.php. Error: " . $e->getMessage());
}

// 2. Test Fetching 'josefa'
$stmt = $pdo->prepare("SELECT * FROM Employees WHERE Username = 'josefa'");
$stmt->execute();
$user = $stmt->fetch();

if ($user) {
    echo "✅ Found user 'josefa'.<br>";
    echo "ID: " . $user['ID'] . "<br>";
    echo "Password in DB: [" . $user['Password'] . "]<br>";
    echo "IsAdmin: " . ($user['isAdmin'] ? 'Yes' : 'No') . "<br>";
} else {
    echo "❌ User 'josefa' NOT found in the database.<br>";
    echo "<strong>Fix:</strong> Run the SQL script again in phpMyAdmin.";
}

// 3. Test Fetching 'lyn'
$stmt2 = $pdo->prepare("SELECT * FROM Employees WHERE Username = 'lyn'");
$stmt2->execute();
$user2 = $stmt2->fetch();

if ($user2) {
    echo "<br>✅ Found user 'lyn'.<br>";
    echo "Password in DB: [" . $user2['Password'] . "]<br>";
} else {
    echo "<br>❌ User 'lyn' NOT found.";
}
?>