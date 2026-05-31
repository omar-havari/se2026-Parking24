<?php
/* paypal-capture.php — captures an approved PayPal order and returns the transaction ID */

require '../config.php';
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    die(json_encode(['error' => 'Method not allowed']));
}

$orderId = trim($_POST['order_id'] ?? '');
if ($orderId === '') {
    http_response_code(400);
    die(json_encode(['error' => 'Missing order_id']));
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

/* 2. Capture the order */
$ch = curl_init($base . '/v2/checkout/orders/' . $orderId . '/capture');
curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER  => true,
    CURLOPT_CUSTOMREQUEST   => 'POST',
    CURLOPT_POSTFIELDS      => '',
    CURLOPT_HTTPHEADER      => [
        'Content-Type: application/json',
        'Content-Length: 0',
        'Authorization: Bearer ' . $tokenData['access_token'],
    ],
    CURLOPT_SSL_VERIFYPEER  => false,
    CURLOPT_SSL_VERIFYHOST  => false,
]);
$rawResponse = curl_exec($ch);
$curlError   = curl_error($ch);
$httpCode    = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

if ($curlError) {
    http_response_code(500);
    die(json_encode(['error' => 'cURL error: ' . $curlError]));
}

$capture = json_decode($rawResponse, true);

if ($capture === null) {
    http_response_code(500);
    die(json_encode(['error' => 'Invalid JSON from PayPal', 'raw' => $rawResponse, 'http_code' => $httpCode]));
}

/* A 2xx with status COMPLETED is success; anything else is a failure */
if ($httpCode < 200 || $httpCode >= 300 || ($capture['status'] ?? '') !== 'COMPLETED') {
    http_response_code(400);
    die(json_encode([
        'error'     => 'Payment not completed',
        'http_code' => $httpCode,
        'status'    => $capture['status'] ?? null,
        'details'   => $capture,
    ]));
}

$transactionId = $capture['purchase_units'][0]['payments']['captures'][0]['id'] ?? '';

echo json_encode(['transaction_id' => $transactionId]);
