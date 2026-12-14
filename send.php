<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

function respond(int $status, array $payload): void
{
    http_response_code($status);
    echo json_encode($payload);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: POST');
    respond(405, ['success' => false, 'message' => 'This endpoint only accepts form submissions.']);
}

function post_value(string $key): string
{
    $value = $_POST[$key] ?? '';
    return is_string($value) ? trim($value) : '';
}

$name = post_value('fullName');
$email = post_value('email');
$contactNumber = post_value('contactNumber');
$preferredTrek = post_value('preferredTrek');
$targetSeason = post_value('targetSeason');
$travelerType = post_value('travelerType');
$experienceLevel = post_value('experienceLevel');
$notes = post_value('notes');

if ($name === '' || strlen($name) > 120 || preg_match('/[\r\n]/', $name)) {
    respond(400, ['success' => false, 'message' => 'Please provide a valid name (up to 120 characters).']);
}

if (strlen($email) > 254 || !filter_var($email, FILTER_VALIDATE_EMAIL) || preg_match('/[\r\n]/', $email)) {
    respond(400, ['success' => false, 'message' => 'Please provide a valid email address.']);
}

if ($contactNumber !== '' && (strlen($contactNumber) > 25 || !preg_match('/^[0-9+\s().-]{7,25}$/', $contactNumber))) {
    respond(400, ['success' => false, 'message' => 'Please provide a valid contact number or leave it blank.']);
}

$requiredFields = [
    'preferred trek' => $preferredTrek,
    'target month or season' => $targetSeason,
    'traveler type' => $travelerType,
    'experience level' => $experienceLevel,
];
foreach ($requiredFields as $label => $value) {
    if ($value === '' || strlen($value) > 200 || preg_match('/[\r\n]/', $value)) {
        respond(400, ['success' => false, 'message' => 'Please provide a valid ' . $label . '.']);
    }
}

if (strlen($notes) > 3000) {
    respond(400, ['success' => false, 'message' => 'Please keep notes under 3,000 characters.']);
}

$body = implode("\n", [
    'TREK INQUIRY — PRATIKSHA KHANAL (POKHARA, NEPAL)',
    '--------------------------------------------------',
    'Name: ' . $name,
    'Email: ' . $email,
    'Contact Number: ' . ($contactNumber !== '' ? $contactNumber : 'Not provided'),
    'Preferred Trek: ' . $preferredTrek,
    'Target Month / Season: ' . $targetSeason,
    'Group / Traveler Type: ' . $travelerType,
    'Experience Level: ' . $experienceLevel,
    'Notes / Questions: ' . ($notes !== '' ? $notes : 'None provided'),
]);

$headers = [
    'From: Pratiksha Khanal Website <no-reply@khanalpratiksha.com.np>',
    'Reply-To: ' . $email,
    'Content-Type: text/plain; charset=UTF-8',
];

$sent = mail(
    'contact@khanalpratiksha.com.np',
    'New trek inquiry from ' . $name,
    $body,
    implode("\r\n", $headers)
);

if (!$sent) {
    error_log('PHP mail() failed while delivering a trek inquiry.');
    respond(503, ['success' => false, 'message' => 'The mail server could not send your inquiry right now. Please try again later.']);
}

respond(200, ['success' => true]);
