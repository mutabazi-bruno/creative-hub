<?php
session_start();
require_once 'config.php';
header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) { http_response_code(401); echo json_encode(['success' => false, 'message' => 'Not logged in']); exit; }

$data = json_decode(file_get_contents('php://input'), true);
$followId = intval($data['follow_id'] ?? 0);

if ($followId === $_SESSION['user_id']) { echo json_encode(['success' => false, 'message' => 'Cannot follow yourself']); exit; }

$stmt = $pdo->prepare("SELECT id FROM follows WHERE follower_id = ? AND followed_id = ?");
$stmt->execute([$_SESSION['user_id'], $followId]);
if ($stmt->fetch()) { echo json_encode(['success' => false, 'message' => 'Already following']); exit; }

$stmt = $pdo->prepare("INSERT INTO follows (follower_id, followed_id, created_at) VALUES (?, ?, NOW())");
$stmt->execute([$_SESSION['user_id'], $followId]);

echo json_encode(['success' => true, 'message' => 'User followed']);
?>