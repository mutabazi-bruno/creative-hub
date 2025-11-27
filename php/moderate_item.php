<?php
session_start();
require_once 'config.php';
header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) { http_response_code(401); echo json_encode(['success' => false]); exit; }

// Check if admin from session or users table
$isAdmin = false;
if (isset($_SESSION['is_admin']) && $_SESSION['is_admin'] === true) {
    $isAdmin = true;
} else {
    $stmt = $pdo->prepare("SELECT is_admin FROM admins WHERE id = ?");
    $stmt->execute([$_SESSION['user_id']]);
    $user = $stmt->fetch();
    $isAdmin = !empty($user['is_admin']);
}

if (!$isAdmin) { http_response_code(403); echo json_encode(['success' => false]); exit; }

$data = json_decode(file_get_contents('php://input'), true);
$id = intval($data['id'] ?? 0);
$action = $data['action'] ?? '';

if (!in_array($action, ['approve', 'remove'])) { echo json_encode(['success' => false]); exit; }

if ($action === 'remove') {
  // delete flagged item (portfolio or project)
  $stmt = $pdo->prepare("SELECT portfolio_item_id, project_id FROM flags WHERE id = ?");
  $stmt->execute([$id]);
  $f = $stmt->fetch();
  if ($f['portfolio_item_id']) {
    $stmt = $pdo->prepare("DELETE FROM portfolio_items WHERE id = ?");
    $stmt->execute([$f['portfolio_item_id']]);
  }
  if ($f['project_id']) {
    $stmt = $pdo->prepare("DELETE FROM projects WHERE id = ?");
    $stmt->execute([$f['project_id']]);
  }
}
$stmt = $pdo->prepare("DELETE FROM flags WHERE id = ?");
$stmt->execute([$id]);

echo json_encode(['success' => true, 'message' => 'Action completed']);
?>