<?php
session_start();
require_once 'config.php';
header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) { http_response_code(401); echo json_encode(['success' => false]); exit; }

// Check if admin from session or admins table
$isAdmin = false;
if (isset($_SESSION['is_admin']) && $_SESSION['is_admin'] === true) {
    $isAdmin = true;
} else {
    $stmt = $pdo->prepare("SELECT id FROM admins WHERE user_id = ?");
    $stmt->execute([$_SESSION['user_id']]);
    $isAdmin = $stmt->fetch() !== false;
}

if (!$isAdmin) { http_response_code(403); echo json_encode(['success' => false]); exit; }

$stats = [];
$stats['users'] = (int)$pdo->query("SELECT COUNT(*) FROM users")->fetchColumn();
$stats['projects'] = (int)$pdo->query("SELECT COUNT(*) FROM projects")->fetchColumn();
$stats['resources'] = (int)$pdo->query("SELECT COUNT(*) FROM learning_resources")->fetchColumn();
$stats['portfolio_items'] = (int)$pdo->query("SELECT COUNT(*) FROM portfolio_items")->fetchColumn();

echo json_encode([
  'success' => true,
  'users' => $stats['users'],
  'projects' => $stats['projects'],
  'resources' => $stats['resources'],
  'portfolio_items' => $stats['portfolio_items']
]);
?>