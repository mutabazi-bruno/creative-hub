<?php
session_start();
require_once 'config.php';
header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Not logged in']);
    return;
}

$userId = $_SESSION['user_id'];

try {
    $stmt = $pdo->prepare('SELECT email, email_verified FROM users WHERE id = ? LIMIT 1');
    $stmt->execute([$userId]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$user) {
        http_response_code(404);
        echo json_encode(['success' => false, 'message' => 'User not found']);
        return;
    }

    if ((int)$user['email_verified'] === 1) {
        echo json_encode(['success' => true, 'message' => 'Email already verified.']);
        return;
    }

    $token = bin2hex(random_bytes(32));
    $stmt  = $pdo->prepare('UPDATE users SET verification_token = ?, verification_sent_at = NOW() WHERE id = ?');
    $stmt->execute([$token, $userId]);

    // For this assignment we return the token instead of sending an email
    echo json_encode([
        'success' => true,
        'message' => 'Verification link generated. Use the token to verify your account.',
        'verification_token' => $token
    ]);
} catch (PDOException $e) {
    error_log('request_verification error: ' . $e->getMessage());
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database error while generating verification']);
}
