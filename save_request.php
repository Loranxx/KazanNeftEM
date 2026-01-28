<?php
// save_request.php (The correct saving script)
header('Content-Type: application/json');
require 'db.php';

try {
    $input = json_decode(file_get_contents('php://input'), true);

    if (!$input) {
        throw new Exception("No valid data received by the server.");
    }

    $assetId = $input['assetId'] ?? 0;
    $priorityId = $input['priorityId'] ?? 0;
    $description = $input['description'] ?? '';
    $other = $input['other'] ?? '';

    // Validation
    if ($assetId == 0 || empty($description)) {
        throw new Exception("Missing required fields: Description cannot be empty.");
    }

    // SQL Insert
    $sql = "INSERT INTO EmergencyMaintenances 
            (AssetID, PriorityID, DescriptionEmergency, OtherConsiderations, EMReportDate, EMStartDate, EMEndDate, EMTechnicianNote) 
            VALUES (?, ?, ?, ?, CURDATE(), NULL, NULL, NULL)";
    
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$assetId, $priorityId, $description, $other]);

    echo json_encode(['success' => true]);

} catch (Exception $e) {
    echo json_encode([
        'success' => false, 
        'message' => $e->getMessage()
    ]);
}
?>