<?php
require_once 'config.php';
header('Content-Type: application/json');

$email = filter_input(INPUT_POST, 'email', FILTER_SANITIZE_EMAIL);

if (!$email) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Email is required']);
    return;
}

try {
    $stmt = $pdo->prepare('SELECT id FROM users WHERE email = ? LIMIT 1');
    $stmt->execute([$email]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$user) {
        // Do not reveal that email does not exist
        echo json_encode(['success' => true, 'message' => 'If that email exists, a reset link has been generated.']);
        return;
    }

    $token   = bin2hex(random_bytes(32));
    $expires = (new DateTime('+1 hour'))->format('Y-m-d H:i:s');

    $upd = $pdo->prepare('UPDATE users SET reset_token = ?, reset_token_expires_at = ? WHERE id = ?');
    $upd->execute([$token, $expires, $user['id']]);

    // For this assignment, return the token so you can test without email
    echo json_encode([
        'success' => true,
        'message' => 'Password reset token generated. Use it within 1 hour.',
        'reset_token' => $token
    ]);
} catch (PDOException $e) {
    error_log('forgot_password error: ' . $e->getMessage());
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database error while generating reset token']);
}
