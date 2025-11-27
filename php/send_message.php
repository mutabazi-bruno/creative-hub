<?php
session_start();
require_once 'config.php';
header('Content-Type: application/json');

error_reporting(E_ALL);
ini_set('display_errors', 0);
ini_set('log_errors', 1);
if (!isset($_SESSION['user_id'])) { 
    http_response_code(401); 
    echo json_encode(['success' => false, 'message' => 'Not logged in']); 
    exit; 
}

$input = file_get_contents('php://input');
$data = json_decode($input, true);
if (json_last_error() !== JSON_ERROR_NONE) {
    echo json_encode(['success' => false, 'message' => 'Invalid JSON: ' . json_last_error_msg()]); 
    exit;
}

$conversationId = isset($data['conversation_id']) ? intval($data['conversation_id']) : 0;
$content = isset($data['content']) ? trim($data['content']) : '';
if (empty($content)) { 
    echo json_encode(['success' => false, 'message' => 'Message cannot be empty']); 
    exit; 
}

if ($conversationId <= 0) { 
    echo json_encode(['success' => false, 'message' => 'Invalid conversation ID']); 
    exit; 
}

try {
    if (!$pdo) {
        throw new Exception("Database connection not available");
    }
    $stmt = $pdo->prepare("SELECT conversation_id FROM conversation_participants WHERE conversation_id = ? AND user_id = ?");
    $stmt->execute([$conversationId, $_SESSION['user_id']]);
    
    if (!$stmt->fetch()) { 
        echo json_encode([
            'success' => false, 
            'message' => 'You are not part of this conversation'
        ]); 
        exit; 
    }
    $stmt = $pdo->prepare("INSERT INTO messages (conversation_id, sender_id, content, sent_at) VALUES (?, ?, ?, NOW())");
    $result = $stmt->execute([$conversationId, $_SESSION['user_id'], $content]);
    
    if (!$result) {
        $errorInfo = $stmt->errorInfo();
        error_log("Insert error: " . print_r($errorInfo, true));
        echo json_encode([
            'success' => false, 
            'message' => 'Failed to save message'
        ]); 
        exit;
    }
    $stmt = $pdo->prepare("SELECT user_id FROM conversation_participants WHERE conversation_id = ? AND user_id != ? LIMIT 1");
    $stmt->execute([$conversationId, $_SESSION['user_id']]);
    $other = $stmt->fetch(PDO::FETCH_ASSOC);

    echo json_encode([
        'success' => true, 
        'message' => 'Message sent',
        'recipient_id' => isset($other['user_id']) ? $other['user_id'] : null
    ]);

} catch (PDOException $e) {
    error_log("PDO error: " . $e->getMessage());
    echo json_encode([
        'success' => false, 
        'message' => 'Database error: ' . $e->getMessage()
    ]);
} catch (Exception $e) {
    error_log("General error: " . $e->getMessage());
    echo json_encode([
        'success' => false, 
        'message' => 'Error: ' . $e->getMessage()
    ]);
}
?>