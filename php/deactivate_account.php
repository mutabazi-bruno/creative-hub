<?php
session_start();
require_once 'config.php';
header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Not logged in']);
    exit;
}

try {
    // Mark user as inactive; assumes users table has an is_active TINYINT(1) column
    $stmt = $pdo->prepare("UPDATE users SET is_active = 0 WHERE id = ?");
    $stmt->execute([$_SESSION['user_id']]);

    // Log the user out after deactivation
    session_unset();
    session_destroy();

    echo json_encode([
        'success' => true,
        'message' => 'Account deactivated successfully.'
    ]);
} catch (PDOException $e) {
    error_log('Deactivate account error: ' . $e->getMessage());
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database error while deactivating account']);
}
