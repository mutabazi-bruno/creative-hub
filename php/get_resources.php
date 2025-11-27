<?php
require_once 'config.php';

$category    = isset($_GET['category']) ? trim($_GET['category']) : '';
$skillLevel  = isset($_GET['skill_level']) ? trim($_GET['skill_level']) : '';

$sql = "SELECT lr.*, u.name as contributor_name 
        FROM learning_resources lr 
        JOIN users u ON lr.contributor_id = u.id ";

$where = [];
$params = [];

if ($category !== '') {
    $where[]      = 'lr.category = ?';
    $params[]     = $category;
}

if ($skillLevel !== '') {
    $where[]  = 'lr.skill_level = ?';
    $params[] = $skillLevel;
}

if ($where) {
    $sql .= ' WHERE ' . implode(' AND ', $where);
}

$sql .= ' ORDER BY lr.created_at DESC LIMIT 50';

$stmt = $pdo->prepare($sql);
$stmt->execute($params);
$resources = $stmt->fetchAll();

echo json_encode(['success' => true, 'resources' => $resources]);
?>