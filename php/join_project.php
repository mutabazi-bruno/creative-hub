<?php
session_start();
require_once 'config.php';

if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Not logged in']);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);
$project_id = $data['project_id'] ?? 0;

// Check if user is already a member
$stmt = $pdo->prepare("SELECT id FROM project_members WHERE project_id = ? AND user_id = ?");
$stmt->execute([$project_id, $_SESSION['user_id']]);
if ($stmt->fetch()) {
    echo json_encode(['success' => false, 'message' => 'You are already a member of this project']);
    exit;
}

// Add user to project
$stmt = $pdo->prepare("INSERT INTO project_members (project_id, user_id, joined_at) VALUES (?, ?, NOW())");
$stmt->execute([$project_id, $_SESSION['user_id']]);

echo json_encode(['success' => true, 'message' => 'Successfully joined the project']);
?>