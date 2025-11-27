<?php
session_start();
require_once 'config.php';
header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Not logged in']);
    exit;
}

$userId = $_SESSION['user_id'];

try {
    // Count unread messages for the current user; assumes messages table has an is_read TINYINT(1) column
    $sql = "
        SELECT COUNT(*) AS unread_count
        FROM messages m
        JOIN conversation_participants cp ON cp.conversation_id = m.conversation_id
        WHERE cp.user_id = :uid
          AND m.sender_id <> :uid
          AND m.is_read = 0
    ";

    $stmt = $pdo->prepare($sql);
    $stmt->execute([':uid' => $userId]);
    $row = $stmt->fetch(PDO::FETCH_ASSOC);

    echo json_encode([
        'success' => true,
        'unread'  => (int)($row['unread_count'] ?? 0)
    ]);
} catch (PDOException $e) {
    error_log('Get unread count error: ' . $e->getMessage());
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database error while counting unread messages']);
}
