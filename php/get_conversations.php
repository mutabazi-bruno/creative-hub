<?php
session_start();
require_once 'config.php';
header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) { http_response_code(401); echo json_encode(['success' => false, 'message' => 'Not logged in']); exit; }

$stmt = $pdo->prepare("
  SELECT c.id as conversation_id, u.name as other_name, u.id as other_user_id,
         (SELECT content FROM messages WHERE conversation_id = c.id ORDER BY sent_at DESC LIMIT 1) as last_message
  FROM conversations c
  JOIN conversation_participants cp ON c.id = cp.conversation_id
  JOIN conversation_participants cp2 ON c.id = cp2.conversation_id
  JOIN users u ON u.id = cp2.user_id
  WHERE cp.user_id = ? AND cp2.user_id != ?
  GROUP BY c.id
  ORDER BY c.updated_at DESC
");
$stmt->execute([$_SESSION['user_id'], $_SESSION['user_id']]);
$convos = $stmt->fetchAll();

echo json_encode(['success' => true, 'conversations' => $convos]);
?>