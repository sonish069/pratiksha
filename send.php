<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

function respond(int $status, array $payload): void
{
    http_response_code($status);
    echo json_encode($payload);
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    respond(405, ['success' => false, 'message' => 'This endpoint only accepts form submissions.']);
}

function post_value(string $key): string
{
    $value = $_POST[$key] ?? '';
    return is_string($value) ? trim($value) : '';
}

/* ---------------------------------------------------------
   Spam protection: honeypot + simple per-IP rate limit
   --------------------------------------------------------- */
$honeypot = post_value('website');
if ($honeypot !== '') {
    // Pretend success so bots do not learn that they were blocked.
    respond(200, ['success' => true]);
}

function enforce_rate_limit(string $ip): void
{
    $limit = 5;
    $windowSeconds = 600;
    $directory = rtrim(sys_get_temp_dir(), DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR . 'pratiksha-inquiry-rate';
    if (!is_dir($directory) && !@mkdir($directory, 0700, true) && !is_dir($directory)) {
        return; // Never block real inquiries because of a temp-dir problem.
    }

    $file = $directory . DIRECTORY_SEPARATOR . hash('sha256', $ip) . '.json';
    $handle = @fopen($file, 'c+');
    if (!$handle) {
        return;
    }

    try {
        if (!flock($handle, LOCK_EX)) {
            return;
        }
        $contents = stream_get_contents($handle);
        $timestamps = [];
        if (is_string($contents) && $contents !== '') {
            $decoded = json_decode($contents, true);
            if (is_array($decoded)) {
                $timestamps = array_values(array_filter($decoded, 'is_int'));
            }
        }

        $now = time();
        $timestamps = array_values(array_filter(
            $timestamps,
            static fn (int $timestamp): bool => ($now - $timestamp) < $windowSeconds
        ));

        if (count($timestamps) >= $limit) {
            respond(429, [
                'success' => false,
                'message' => 'Too many inquiries sent from this connection. Please wait a few minutes or email contact@khanalpratiksha.com.np.',
            ]);
        }

        $timestamps[] = $now;
        ftruncate($handle, 0);
        rewind($handle);
        fwrite($handle, json_encode($timestamps));
        fflush($handle);
    } finally {
        flock($handle, LOCK_UN);
        fclose($handle);
    }
}

$clientIp = (string) ($_SERVER['REMOTE_ADDR'] ?? 'unknown');
enforce_rate_limit($clientIp);

/* ---------------------------------------------------------
   Read and validate fields
   --------------------------------------------------------- */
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

$allowedTreks = [
    'Manaslu Circuit Trek',
    'Mardi Himal Trek',
    'Annapurna Base Camp',
    'Annapurna Circuit',
    'Everest Base Camp',
    'Custom Yoga & Photography Trek',
];

$allowedTravelerTypes = [
    'Solo Woman Traveler',
    'Couple (2 people)',
    'Friends / Family (3–6 people)',
    'Custom Private Group',
];

$allowedExperienceLevels = [
    'First-time Himalayan Trekker',
    'Moderate (day hikes / multi-day)',
    'Experienced (high altitude)',
];

if (!in_array($preferredTrek, $allowedTreks, true)) {
    respond(400, ['success' => false, 'message' => 'Please select a valid preferred trek or custom option.']);
}

if ($targetSeason === '' || strlen($targetSeason) > 200 || preg_match('/[\r\n]/', $targetSeason)) {
    respond(400, ['success' => false, 'message' => 'Please share a valid target month or season.']);
}

if (!in_array($travelerType, $allowedTravelerTypes, true)) {
    respond(400, ['success' => false, 'message' => 'Please select a valid group size or traveler type.']);
}

if (!in_array($experienceLevel, $allowedExperienceLevels, true)) {
    respond(400, ['success' => false, 'message' => 'Please select a valid trekking experience level.']);
}

if (strlen($notes) > 3000) {
    respond(400, ['success' => false, 'message' => 'Please keep notes under 3,000 characters.']);
}

$notes = str_replace("\0", '', $notes);

/* ---------------------------------------------------------
   Build and send the email
   --------------------------------------------------------- */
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

$sent = @mail(
    'contact@khanalpratiksha.com.np',
    'New trek inquiry from ' . $name,
    $body,
    implode("\r\n", $headers),
    '-fno-reply@khanalpratiksha.com.np'
);

if (!$sent) {
    error_log('PHP mail() failed while delivering a trek inquiry.');
    respond(503, ['success' => false, 'message' => 'The mail server could not send your inquiry right now. Please try again later.']);
}

respond(200, ['success' => true]);
