<?php
require '../db.php';

$result = $conn->query("SELECT * FROM spaces ORDER BY id ASC");

$spaces = [];
while ($row = $result->fetch_assoc()) {
    $spaces[] = $row;
}

echo json_encode($spaces);
?>