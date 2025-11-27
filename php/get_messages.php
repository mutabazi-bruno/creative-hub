<?php
session_start();
require_once 'config.php';
header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode([
        'success' => false,
        'message' => 'Not logged in'
    ]);
    exit;
}

$conversationId = isset($_GET['conversation_id']) ? intval($_GET['conversation_id']) : 0;

if ($conversationId <= 0) {
    echo json_encode([
        'success' => false,
        'message' => 'Invalid conversation ID'
    ]);
    exit;
}

try {
    $stmt = $pdo->prepare("SELECT conversation_id FROM conversation_participants WHERE conversation_id = ? AND user_id = ?");
    $stmt->execute([$conversationId, $_SESSION['user_id']]);
    
    if (!$stmt->fetch()) {
        echo json_encode([
            'success' => false,
            'message' => 'You are not part of this conversation'
        ]);
        exit;
    }
    $mark = $pdo->prepare("
        UPDATE messages
        SET is_read = 1
        WHERE conversation_id = ?
          AND sender_id <> ?
          AND is_read = 0
    ");
    $mark->execute([$conversationId, $_SESSION['user_id']]);
    $stmt = $pdo->prepare("
        SELECT 
            m.id,
            m.conversation_id,
            m.sender_id,
            m.content,
            m.sent_at,
            u.name as sender_name
        FROM messages m
        JOIN users u ON m.sender_id = u.id
        WHERE m.conversation_id = ?
        ORDER BY m.sent_at ASC
    ");
    
    $stmt->execute([$conversationId]);
    $messages = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'success' => true,
        'messages' => $messages
    ]);

} catch (PDOException $e) {
    error_log("Get messages error: " . $e->getMessage());
    echo json_encode([
        'success' => false,
        'message' => 'Database error: ' . $e->getMessage()
    ]);
}
?>