<?php
// update_request.php
header('Content-Type: application/json');
require 'db.php';

$input = json_decode(file_get_contents('php://input'), true);

$requestId = $input['requestId'] ?? 0;
$startDate = $input['startDate'] ?? null;
$endDate   = $input['endDate'] ?? null;
$note      = $input['note'] ?? '';
$parts     = $input['parts'] ?? [];

try {
    $pdo->beginTransaction();

    // 1. Update the record
    $sqlUpd = "UPDATE EmergencyMaintenances 
               SET EMStartDate = ?, EMEndDate = ?, EMTechnicianNote = ? 
               WHERE ID = ?";
    $stmtUpd = $pdo->prepare($sqlUpd);
    $stmtUpd->execute([$startDate, $endDate, $note, $requestId]);
    
    // Check if the ID actually existed
    $rowCount = $stmtUpd->rowCount();

    // 2. Clear and Insert Parts
    $stmtDel = $pdo->prepare("DELETE FROM ChangedParts WHERE EmergencyMaintenanceID = ?");
    $stmtDel->execute([$requestId]);

    foreach ($parts as $part) {
        $stmtIns = $pdo->prepare("INSERT INTO ChangedParts (EmergencyMaintenanceID, PartID, Amount) VALUES (?, ?, ?)");
        $stmtIns->execute([$requestId, $part['id'], $part['amount']]);
    }

    $pdo->commit();

    if ($rowCount > 0) {
        echo json_encode(['success' => true, 'message' => 'Updated successfully']);
    } else {
        echo json_encode(['success' => false, 'message' => 'No rows were changed. Is the ID correct?']);
    }

} catch (Exception $e) {
    $pdo->rollBack();
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
?>