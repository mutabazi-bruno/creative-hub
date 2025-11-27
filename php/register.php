<?php
require_once 'config.php';

$username = trim($_POST['username'] ?? '');
$name     = trim($_POST['name'] ?? '');
$email    = filter_input(INPUT_POST, 'email', FILTER_SANITIZE_EMAIL);
$phone    = trim($_POST['phone'] ?? '');
$country  = trim($_POST['country'] ?? '');
$password = $_POST['password'] ?? '';
$errors = [];
if (!$username || !$name || !$email || !$country || !$password || strlen($password) < 6) {
    $errors[] = 'All fields are required and password must be 6+ chars.';
}
$stmt = $pdo->prepare("SELECT id FROM users WHERE username = ? OR email = ? LIMIT 1");
$stmt->execute([$username, $email]);
if ($stmt->fetch()) {
    $errors[] = 'Username or email already taken.';
}

if ($errors) {
    http_response_code(400);
    echo json_encode(['success' => false, 'messages' => $errors]);
    exit;
}
$hash  = password_hash($password, PASSWORD_DEFAULT);
$token = bin2hex(random_bytes(32));

$stmt = $pdo->prepare(
    "INSERT INTO users (username, name, email, phone, country, password, email_verified, verification_token, verification_sent_at) 
     VALUES (?, ?, ?, ?, ?, ?, 0, ?, NOW())"
);
$stmt->execute([$username, $name, $email, $phone, $country, $hash, $token]);

echo json_encode([
    'success' => true,
    'message' => 'Account created! Please verify your email before logging in.',
    'verification_token' => $token
]);
exit;
?>