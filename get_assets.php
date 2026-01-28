<?php
// get_assets.php
header('Content-Type: application/json');
require 'db.php';

$userId = $_GET['userId'] ?? 0;

if ($userId == 0) {
    echo json_encode([]);
    exit;
}

// Complex SQL: Get Assets + Count EMs + Check for Open Requests
$sql = "
    SELECT 
        a.ID, 
        a.AssetSN, 
        a.AssetName,
        -- Subquery 1: Get the last date an EM was closed for this asset
        (SELECT MAX(EMEndDate) FROM EmergencyMaintenances em WHERE em.AssetID = a.ID) as LastClosedEM,
        
        -- Subquery 2: Count how many closed requests exist
        (SELECT COUNT(*) FROM EmergencyMaintenances em WHERE em.AssetID = a.ID AND em.EMEndDate IS NOT NULL) as NumberOfEMs,
        
        -- Subquery 3: Check if there is currently an OPEN request (EndDate is null)
        (SELECT COUNT(*) FROM EmergencyMaintenances em WHERE em.AssetID = a.ID AND em.EMEndDate IS NULL) as OpenRequests
    FROM Assets a
    WHERE a.EmployeeID = ?
";

try {
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$userId]);
    $assets = $stmt->fetchAll();

    echo json_encode($assets);
} catch (Exception $e) {
    echo json_encode(['error' => $e->getMessage()]);
}
?>