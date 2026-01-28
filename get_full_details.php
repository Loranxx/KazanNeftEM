<?php
header('Content-Type: application/json');
require 'db.php';

$requestId = $_GET['id'] ?? 0;

if ($requestId == 0) {
    echo json_encode(['error' => 'No ID provided']);
    exit;
}

try {
    // 1. Get Request and Asset info
    $sqlReq = "
        SELECT 
            em.ID, em.AssetID, em.EMReportDate, em.EMStartDate, em.EMEndDate, em.EMTechnicianNote,
            a.AssetSN, a.AssetName, d.Name as DepartmentName
        FROM EmergencyMaintenances em
        JOIN Assets a ON em.AssetID = a.ID
        JOIN DepartmentLocations dl ON a.DepartmentLocationID = dl.ID
        JOIN Departments d ON dl.DepartmentID = d.ID
        WHERE em.ID = ?
    ";
    $stmtReq = $pdo->prepare($sqlReq);
    $stmtReq->execute([$requestId]);
    $requestData = $stmtReq->fetch();

    // 2. Get All Available Parts for the dropdown
    $parts = $pdo->query("SELECT ID, Name FROM Parts")->fetchAll();

    echo json_encode([
        'request' => $requestData,
        'parts' => $parts
    ]);

} catch (Exception $e) {
    echo json_encode(['error' => $e->getMessage()]);
}
?>