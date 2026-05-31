<?php
/* chatbot.php — receives a user message, asks Claude, returns a reply
   The JS sends:  POST { message: "..." }
   This returns:  JSON { reply: "..." }                                  */

require_once __DIR__ . '/config.php';

header('Content-Type: application/json');

/* ── 1. Read and validate the incoming message ─────────────── */

$message = trim($_POST['message'] ?? '');
if ($message === '') {
    die(json_encode(['reply' => 'Please send a message.']));
}

/* ── 2. Pull live parking stats (skip gracefully if DB is not ready) ─ */

$free = $occupied = $reserved = 0;

@include_once 'db.php';   /* @ suppresses errors if DB connection fails */
if (isset($conn) && !$conn->connect_error) {
    $statsRow = $conn->query(
        "SELECT
            SUM(status = 'free')     AS free,
            SUM(status = 'occupied') AS occupied,
            SUM(status = 'reserved') AS reserved
         FROM spaces"
    )->fetch_assoc();

    $free     = (int)($statsRow['free']     ?? 0);
    $occupied = (int)($statsRow['occupied'] ?? 0);
    $reserved = (int)($statsRow['reserved'] ?? 0);
}

/* ── 3. Build the system prompt with live context ──────────── */

$systemPrompt = "You are a helpful parking assistant for ParkHub, Lot A.
Current status: {$free} free, {$occupied} occupied, {$reserved} reserved (50 total).
Rates: \$2.50/hour, daily max \$18. Hours: 6:00 AM – 11:00 PM.
Disabled spaces: A-05, A-18, A-36. EV charging: A-10, A-22, A-40, A-49.
Answer concisely in 1-3 sentences. Only answer parking-related questions.";

/* ── 4. Call the Claude API ────────────────────────────────── */

$apiKey = ANTHROPIC_API_KEY; /* defined in config.php */

$payload = [
    'model'      => 'claude-haiku-4-5-20251001', /* Claude Haiku 4.5 — fast and cheap */
    'max_tokens' => 200,
    'system'     => $systemPrompt,
    'messages'   => [
        ['role' => 'user', 'content' => $message]
    ]
];

$ch = curl_init('https://api.anthropic.com/v1/messages');
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_POST,           true);
curl_setopt($ch, CURLOPT_POSTFIELDS,     json_encode($payload));
curl_setopt($ch, CURLOPT_HTTPHEADER,     [
    'Content-Type: application/json',
    'x-api-key: '          . $apiKey,
    'anthropic-version: 2023-06-01'
]);
/* Required for XAMPP — allows cURL to make HTTPS requests */
curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
curl_setopt($ch, CURLOPT_SSL_VERIFYHOST, false);

$response = curl_exec($ch);
$curlErr  = curl_error($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

/* ── 5. Parse and return the reply ────────────────────────── */

if ($curlErr) {
    /* cURL itself failed (no internet, SSL blocked, etc.) */
    echo json_encode(['reply' => 'Could not reach the AI service. Check your internet connection.']);
    exit;
}

if ($httpCode !== 200) {
    /* Return the raw API error so it is easy to diagnose */
    $apiError = json_decode($response, true);
    $detail   = $apiError['error']['message'] ?? $response;
    echo json_encode(['reply' => 'API error ' . $httpCode . ': ' . $detail]);
    exit;
}

$decoded = json_decode($response, true);
$reply   = $decoded['content'][0]['text'] ?? 'Sorry, I could not process that.';

echo json_encode(['reply' => $reply]);
?>
