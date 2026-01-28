<?php
// login.php (Debug Version)
header('Content-Type: application/json');
require 'db.php';

// 1. Receive Raw Input
$rawInput = file_get_contents('php://input');
$input = json_decode($rawInput, true);

$username = $input['username'] ?? '';
$password = $input['password'] ?? '';

// 2. Query DB
$stmt = $pdo->prepare("SELECT ID, isAdmin, Username, Password FROM Employees WHERE Username = ?");
$stmt->execute([$username]);
$user = $stmt->fetch();

if (!$user) {
    // Debug: Tell user username wasn't found
    echo json_encode([
        'success' => false, 
        'message' => "User '$username' not found in database."
    ]);
    exit;
}

// 3. Verify Password (Case Sensitive Check)
// Note: We cast both to strings to ensure numbers match text
if ((string)$user['Password'] !== (string)$password) {
    echo json_encode([
        'success' => false, 
        'message' => "Wrong password! DB expects: [" . $user['Password'] . "] but you sent: [" . $password . "]"
    ]);
    exit;
}

// 4. Success!
// Fix for isAdmin logic: In your DB, 'Accountable Party' has NULL, 'Manager' has 1.
$isAdmin = ($user['isAdmin'] == 1); 

echo json_encode([
    'success' => true,
    'userId' => $user['ID'],
    'isAdmin' => $isAdmin
]);
?>