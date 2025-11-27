<?php
session_start();
require_once 'config.php';
header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) { http_response_code(401); echo json_encode(['success' => false, 'message' => 'Not logged in']); exit; }

$data = json_decode(file_get_contents('php://input'), true);
$resourceId = intval($data['resource_id'] ?? 0);
$rating = intval($data['rating'] ?? 0);
$comment = trim($data['comment'] ?? '');

if (!$resourceId || $rating < 1 || $rating > 5) { echo json_encode(['success' => false, 'message' => 'Invalid rating']); exit; }

$stmt = $pdo->prepare("REPLACE INTO resource_ratings (resource_id, user_id, rating, comment, created_at) VALUES (?, ?, ?, ?, NOW())");
$stmt->execute([$resourceId, $_SESSION['user_id'], $rating, $comment]);

echo json_encode(['success' => true, 'message' => 'Rating submitted']);
?>