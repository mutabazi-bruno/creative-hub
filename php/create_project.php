<?php
session_start();
require_once 'config.php';

if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Not logged in']);
    exit;
}

$title = trim($_POST['title'] ?? '');
$description = trim($_POST['description'] ?? '');
$category = trim($_POST['category'] ?? '');
$skills_needed = trim($_POST['skills_needed'] ?? '');
$team_size = intval($_POST['team_size'] ?? 1);
$isPrivate = isset($_POST['is_private']) ? 1 : 0;

if (empty($title) || empty($description) || empty($category)) {
    echo json_encode(['success' => false, 'message' => 'Please fill all required fields']);
    exit;
}

$stmt = $pdo->prepare(
    "INSERT INTO projects (creator_id, title, description, category, skills_needed, team_size, is_private, created_at) 
     VALUES (?, ?, ?, ?, ?, ?, ?, NOW())"
);
$stmt->execute([$_SESSION['user_id'], $title, $description, $category, $skills_needed, $team_size, $isPrivate]);

echo json_encode(['success' => true, 'message' => 'Project created successfully']);
?>