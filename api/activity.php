<?php
require '../db.php';

$result = $conn->query("
    SELECT a.*, s.label 
    FROM activity_log a
    JOIN spaces s ON a.space_id = s.id
    ORDER BY a.created_at DESC
    LIMIT 6
");

$logs = [];
while ($row = $result->fetch_assoc()) {
    $logs[] = $row;
}

echo json_encode($logs);
?>