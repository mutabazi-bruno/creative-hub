<?php
session_start();
require_once 'config.php';

if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['success' => false]);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);
$id   = $data['id'] ?? 0;

$stmt = $pdo->prepare("SELECT file_path FROM portfolio_items WHERE id = ? AND user_id = ?");
$stmt->execute([$id, $_SESSION['user_id']]);
$item = $stmt->fetch();
if ($item) {
    @unlink(__DIR__ . '/../' . $item['file_path']);
}

$stmt = $pdo->prepare("DELETE FROM portfolio_items WHERE id = ? AND user_id = ?");
$stmt->execute([$id, $_SESSION['user_id']]);

echo json_encode(['success' => true, 'message' => 'Item deleted']);
?>