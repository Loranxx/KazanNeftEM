<?php
header('Content-Type: application/json');
require 'db.php';

$assetId = $_GET['id'] ?? 0;

if ($assetId == 0) {
    echo json_encode(['error' => 'No ID provided']);
    exit;
}

$sql = "
    SELECT 
        a.AssetSN, 
        a.AssetName, 
        d.Name as DepartmentName 
    FROM Assets a
    JOIN DepartmentLocations dl ON a.DepartmentLocationID = dl.ID
    JOIN Departments d ON dl.DepartmentID = d.ID
    WHERE a.ID = ?
";

$stmt = $pdo->prepare($sql);
$stmt->execute([$assetId]);
$asset = $stmt->fetch();

if ($asset) {
    echo json_encode($asset);
} else {
    echo json_encode(['error' => 'Asset not found']);
}
?>