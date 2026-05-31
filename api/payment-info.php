<?php
/* payment-info.php — returns the public PayPal client ID to the frontend */

require '../config.php';
header('Content-Type: application/json');

echo json_encode(['client_id' => PAYPAL_CLIENT_ID]);
