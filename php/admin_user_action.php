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
$userId = intval($data['user_id'] ?? 0);
$action = $data['action'] ?? '';

if ($userId <= 0 || !$action) {
  echo json_encode(['success' => false, 'message' => 'Invalid request']);
  exit;
}

switch ($action) {
  case 'suspend':
    $stmt = $pdo->prepare("UPDATE users SET is_suspended = 1 WHERE id = ?");
    $stmt->execute([$userId]);
    echo json_encode(['success' => true, 'message' => 'User suspended']);
    break;
  case 'restore':
    $stmt = $pdo->prepare("UPDATE users SET is_suspended = 0 WHERE id = ?");
    $stmt->execute([$userId]);
    echo json_encode(['success' => true, 'message' => 'User restored']);
    break;
  case 'promote':
    $stmt = $pdo->prepare("UPDATE users SET is_admin = 1 WHERE id = ?");
    $stmt->execute([$userId]);
    echo json_encode(['success' => true, 'message' => 'User promoted to admin']);
    break;
  case 'demote':
    $stmt = $pdo->prepare("UPDATE users SET is_admin = 0 WHERE id = ?");
    $stmt->execute([$userId]);
    echo json_encode(['success' => true, 'message' => 'Admin access revoked']);
    break;
  case 'delete':
    if ($userId === (int) $_SESSION['user_id']) {
      echo json_encode(['success' => false, 'message' => 'You cannot delete your own account']);
      break;
    }
    $stmt = $pdo->prepare("DELETE FROM users WHERE id = ?");
    $stmt->execute([$userId]);
    echo json_encode(['success' => true, 'message' => 'User deleted']);
    break;
  default:
    echo json_encode(['success' => false, 'message' => 'Unsupported action']);
}
?>