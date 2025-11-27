<?php
session_start();
require_once 'config.php';
header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) { 
    echo json_encode(['success' => false, 'is_admin' => false]); 
    exit; 
}

// Check if user is admin from session (set during login from admins table)
if (isset($_SESSION['is_admin']) && $_SESSION['is_admin'] === true) {
    echo json_encode(['success' => true, 'is_admin' => true]);
    exit;
}

// Otherwise check users table for is_admin flag
$stmt = $pdo->prepare("SELECT is_admin FROM users WHERE id = ?");
$stmt->execute([$_SESSION['user_id']]);
$user = $stmt->fetch();
echo json_encode(['success' => true, 'is_admin' => (bool)($user['is_admin'] ?? false)]);
?>