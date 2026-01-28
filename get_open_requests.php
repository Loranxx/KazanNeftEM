<?php
// get_open_requests.php
header('Content-Type: application/json');
require 'db.php';

// SQL logic: 
// 1. Join tables to get Names instead of just IDs.
// 2. Filter for Open Requests only (EMEndDate IS NULL).
// 3. SORTING (Requirement 2.6): 
//    Priority 3 (Very High) first, then 2 (High), then 1 (General).
//    Then sort by date (Oldest first).
$sql = "
    SELECT 
        em.ID as RequestID,
        a.AssetSN, 
        a.AssetName, 
        em.EMReportDate, 
        CONCAT(e.FirstName, ' ', e.LastName) as EmployeeFullName,
        d.Name as DepartmentName,
        p.Name as PriorityName,
        p.ID as PriorityID
    FROM EmergencyMaintenances em
    JOIN Assets a ON em.AssetID = a.ID
    JOIN Employees e ON a.EmployeeID = e.ID
    JOIN DepartmentLocations dl ON a.DepartmentLocationID = dl.ID
    JOIN Departments d ON dl.DepartmentID = d.ID
    JOIN Priorities p ON em.PriorityID = p.ID
    WHERE em.EMEndDate IS NULL
    ORDER BY p.ID DESC, em.EMReportDate ASC
";

try {
    $stmt = $pdo->query($sql);
    $requests = $stmt->fetchAll();
    echo json_encode($requests);
} catch (Exception $e) {
    echo json_encode(['error' => $e->getMessage()]);
}
?>