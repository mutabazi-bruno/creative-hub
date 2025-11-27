<?php
require_once 'config.php';

if (!isset($_GET['project_id'])) {
    echo json_encode(['success' => false, 'message' => 'Project ID required']);
    exit;
}

$projectId = $_GET['project_id'];

try {
    $stmt = $pdo->prepare(
        "SELECT p.*, u.name as creator_name 
         FROM projects p 
         JOIN users u ON p.creator_id = u.id 
         WHERE p.id = ?"
    );
    $stmt->execute([$projectId]);
    $project = $stmt->fetch();

    if ($project) {
        echo json_encode(['success' => true, 'project' => $project]);
    } else {
        echo json_encode(['success' => false, 'message' => 'Project not found']);
    }
} catch (Exception $e) {
    echo json_encode(['success' => false, 'message' => 'Error fetching project details']);
}
?>
