<?php
/* paypal-create.php — creates a PayPal order and returns its ID to the frontend */

require '../config.php';
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    die(json_encode(['error' => 'Method not allowed']));
}

$amount = $_POST['amount'] ?? '';
if (!in_array($amount, ['1.00', '2.00'], true)) {
    http_response_code(400);
    die(json_encode(['error' => 'Invalid amount']));
}

$base = PAYPAL_MODE === 'live'
    ? 'https://api-m.paypal.com'
    : 'https://api-m.sandbox.paypal.com';

/* 1. Get an access token */
$ch = curl_init($base . '/v1/oauth2/token');
curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_POST           => true,
    CURLOPT_POSTFIELDS     => 'grant_type=client_credentials',
    CURLOPT_USERPWD        => PAYPAL_CLIENT_ID . ':' . PAYPAL_SECRET,
    CURLOPT_HTTPHEADER     => ['Accept: application/json'],
    CURLOPT_SSL_VERIFYPEER => false,
    CURLOPT_SSL_VERIFYHOST => false,
]);
$tokenData = json_decode(curl_exec($ch), true);
curl_close($ch);

if (empty($tokenData['access_token'])) {
    http_response_code(500);
    die(json_encode(['error' => 'Could not get PayPal access token']));
}

/* 2. Create the order */
$ch = curl_init($base . '/v2/checkout/orders');
curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_POST           => true,
    CURLOPT_POSTFIELDS     => json_encode([
        'intent' => 'CAPTURE',
        'purchase_units' => [[
            'amount' => ['currency_code' => 'USD', 'value' => $amount],
            'description' => 'ParkHub Parking Reservation',
        ]],
    ]),
    CURLOPT_HTTPHEADER => [
        'Content-Type: application/json',
        'Authorization: Bearer ' . $tokenData['access_token'],
    ],
    CURLOPT_SSL_VERIFYPEER => false,
    CURLOPT_SSL_VERIFYHOST => false,
]);
$order = json_decode(curl_exec($ch), true);
curl_close($ch);

if (empty($order['id'])) {
    http_response_code(500);
    die(json_encode(['error' => 'Could not create PayPal order']));
}

echo json_encode(['id' => $order['id']]);
