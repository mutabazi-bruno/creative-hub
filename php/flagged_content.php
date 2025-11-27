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
    $admin = $stmt->fetch();
    $isAdmin = !empty($admin['id']);
}

if (!$isAdmin) { http_response_code(403); echo json_encode(['success' => false]); exit; }

$stmt = $pdo->prepare("
  SELECT f.id, f.reason, f.created_at, u.name as user_name, p.title, pi.title as portfolio_title
  FROM flags f
  JOIN users u ON u.id = f.user_id
  LEFT JOIN projects p ON p.id = f.project_id
  LEFT JOIN portfolio_items pi ON pi.id = f.portfolio_item_id
  ORDER BY f.created_at DESC
");
$stmt->execute([]);
$flagged = $stmt->fetchAll();

echo json_encode(['success' => true, 'flagged' => $flagged]);
?>