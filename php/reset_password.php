<?php
require_once 'config.php';
header('Content-Type: application/json');

$token    = trim($_POST['token'] ?? '');
$password = $_POST['password'] ?? '';

if ($token === '' || $password === '') {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Token and new password are required']);
    return;
}

if (strlen($password) < 6) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Password must be at least 6 characters']);
    return;
}

try {
    $stmt = $pdo->prepare('SELECT id, reset_token_expires_at FROM users WHERE reset_token = ? LIMIT 1');
    $stmt->execute([$token]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$user) {
        http_response_code(404);
        echo json_encode(['success' => false, 'message' => 'Invalid or expired reset token']);
        return;
    }

    if (!empty($user['reset_token_expires_at'])) {
        $now     = new DateTime();
        $expires = new DateTime($user['reset_token_expires_at']);
        if ($now > $expires) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Reset token has expired']);
            return;
        }
    }

    $hash = password_hash($password, PASSWORD_DEFAULT);

    $upd = $pdo->prepare('UPDATE users SET password = ?, reset_token = NULL, reset_token_expires_at = NULL WHERE id = ?');
    $upd->execute([$hash, $user['id']]);

    echo json_encode(['success' => true, 'message' => 'Password updated successfully. You can now log in.']);
} catch (PDOException $e) {
    error_log('reset_password error: ' . $e->getMessage());
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database error while resetting password']);
}
