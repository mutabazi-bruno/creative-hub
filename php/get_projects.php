<?php
require_once 'config.php';

$stmt = $pdo->prepare(
    "SELECT p.*, u.name as creator_name 
     FROM projects p 
     JOIN users u ON p.creator_id = u.id 
     WHERE p.status = 'open'
     ORDER BY p.created_at DESC 
     LIMIT 6"
);
$stmt->execute();
$projects = $stmt->fetchAll();

echo json_encode(['success' => true, 'projects' => $projects]);
?>