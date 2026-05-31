<?php
require '../db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    die(json_encode(['error' => 'Method not allowed']));
}

$space_id       = intval($_POST['space_id']);
$customer_name  = $conn->real_escape_string($_POST['customer_name']  ?? '');
$plate_number   = $conn->real_escape_string($_POST['plate_number']   ?? '');
$duration_days  = intval($_POST['duration_days'] ?? 1);
$payment_method = $conn->real_escape_string($_POST['payment_method'] ?? 'cash');
$transaction_id = $conn->real_escape_string($_POST['transaction_id'] ?? '');
$set_occupied   = isset($_POST['set_occupied']) && $_POST['set_occupied'] === 'true';

/* Validate duration */
if (!in_array($duration_days, [1, 2])) $duration_days = 1;

/* Require a transaction ID for PayPal payments */
if ($payment_method === 'paypal' && $transaction_id === '') {
    http_response_code(400);
    die(json_encode(['error' => 'PayPal transaction ID is required']));
}
$amount = $duration_days * 1.00;

/* Calculate reservation window from now */
$reserved_from  = date('Y-m-d H:i:s');
$reserved_until = date('Y-m-d H:i:s', strtotime("+{$duration_days} days"));

/* Check the space is still free */
$check = $conn->query("SELECT status FROM spaces WHERE id = $space_id");
$space = $check->fetch_assoc();

if (!$space) {
    http_response_code(404);
    die(json_encode(['error' => 'Space not found']));
}
if ($space['status'] !== 'free') {
    http_response_code(409);
    die(json_encode(['error' => 'Space is no longer available']));
}

/* Insert reservation */
$conn->query("
    INSERT INTO reservations
        (space_id, customer_name, plate_number, reserved_from, reserved_until,
         duration_days, payment_method, transaction_id, amount)
    VALUES
        ($space_id, '$customer_name', '$plate_number', '$reserved_from', '$reserved_until',
         $duration_days, '$payment_method', '$transaction_id', $amount)
");

/* Update space status */
$newStatus = $set_occupied ? 'occupied' : 'reserved';
$conn->query("UPDATE spaces SET status = '$newStatus' WHERE id = $space_id");

/* Log the event */
$eventType = $set_occupied ? 'entry' : 'reserved';
$conn->query("
    INSERT INTO activity_log (space_id, event_type, plate_number, note)
    VALUES ($space_id, '$eventType', '$plate_number', '$eventType by $customer_name')
");

echo json_encode(['success' => true, 'status' => $newStatus, 'amount' => $amount]);
?>
