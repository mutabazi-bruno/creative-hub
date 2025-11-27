<?php
session_start();
require_once 'config.php';
header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) { http_response_code(401); echo json_encode(['success' => false, 'message' => 'Not logged in']); exit; }

$data = json_decode(file_get_contents('php://input'), true);
$userId = intval($data['user_id'] ?? 0);
if ($userId === $_SESSION['user_id']) { echo json_encode(['success' => false, 'message' => 'Cannot chat with yourself']); exit; }

// check if exists
$stmt = $pdo->prepare("
  SELECT c.id FROM conversations c
  JOIN conversation_participants cp ON c.id = cp.conversation_id
  JOIN conversation_participants cp2 ON c.id = cp2.conversation_id
  WHERE cp.user_id = ? AND cp2.user_id = ?
");
$stmt->execute([$_SESSION['user_id'], $userId]);
$existing = $stmt->fetch();
if ($existing) { echo json_encode(['success' => true, 'conversation_id' => $existing['id'], 'other_name' => '']); exit; }

// create
$pdo->beginTransaction();
$stmt = $pdo->prepare("INSERT INTO conversations (updated_at) VALUES (NOW())");
$stmt->execute([]);
$convId = $pdo->lastInsertId();
$stmt = $pdo->prepare("INSERT INTO conversation_participants (conversation_id, user_id) VALUES (?, ?)");
$stmt->execute([$convId, $_SESSION['user_id']]);
$stmt->execute([$convId, $userId]);
$pdo->commit();

$stmt = $pdo->prepare("SELECT name FROM users WHERE id = ?");
$stmt->execute([$userId]);
$other = $stmt->fetch();

echo json_encode(['success' => true, 'conversation_id' => $convId, 'other_name' => $other['name']]);
?>