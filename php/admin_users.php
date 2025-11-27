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

$stmt = $pdo->prepare("SELECT id, username, name, email, country, created_at, is_admin, is_suspended FROM users ORDER BY created_at DESC");
$stmt->execute([]);
$users = $stmt->fetchAll();

echo json_encode(['success' => true, 'users' => $users]);
?>