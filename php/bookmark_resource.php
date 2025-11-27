<?php
session_start();
require_once 'config.php';

if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Not logged in']);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);
$resource_id = $data['resource_id'] ?? 0;

// Check if already bookmarked
$stmt = $pdo->prepare("SELECT id FROM bookmarks WHERE user_id = ? AND resource_id = ?");
$stmt->execute([$_SESSION['user_id'], $resource_id]);
if ($stmt->fetch()) {
    echo json_encode(['success' => false, 'message' => 'Resource already bookmarked']);
    exit;
}

// Add bookmark
$stmt = $pdo->prepare("INSERT INTO bookmarks (user_id, resource_id, created_at) VALUES (?, ?, NOW())");
$stmt->execute([$_SESSION['user_id'], $resource_id]);

echo json_encode(['success' => true, 'message' => 'Resource bookmarked successfully']);
?>