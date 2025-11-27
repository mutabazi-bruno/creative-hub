<?php
require_once 'config.php';
header('Content-Type: application/json');

$token = isset($_GET['token']) ? trim($_GET['token']) : '';

if ($token === '') {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Missing verification token']);
    return;
}

try {
    $stmt = $pdo->prepare('SELECT id, email_verified FROM users WHERE verification_token = ? LIMIT 1');
    $stmt->execute([$token]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$user) {
        http_response_code(404);
        echo json_encode(['success' => false, 'message' => 'Invalid or expired verification token']);
        return;
    }

    if ((int)$user['email_verified'] === 1) {
        echo json_encode(['success' => true, 'message' => 'Email already verified.']);
        return;
    }

    $update = $pdo->prepare('UPDATE users SET email_verified = 1, verification_token = NULL WHERE id = ?');
    $update->execute([$user['id']]);

    echo json_encode(['success' => true, 'message' => 'Email verified successfully. You can now log in.']);
} catch (PDOException $e) {
    error_log('verify_email error: ' . $e->getMessage());
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database error while verifying email']);
}
