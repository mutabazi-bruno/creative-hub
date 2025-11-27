<?php
session_start();
require_once 'config.php';
header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Not logged in']);
    exit;
}

$projectId = isset($_GET['project_id']) ? (int)$_GET['project_id'] : 0;

if ($projectId <= 0) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid project']);
    exit;
}

try {
    // Ensure user is member or creator
    $stmt = $pdo->prepare('SELECT id FROM project_members WHERE project_id = ? AND user_id = ? LIMIT 1');
    $stmt->execute([$projectId, $_SESSION['user_id']]);
    if (!$stmt->fetch()) {
        $check = $pdo->prepare('SELECT id FROM projects WHERE id = ? AND creator_id = ? LIMIT 1');
        $check->execute([$projectId, $_SESSION['user_id']]);
        if (!$check->fetch()) {
            http_response_code(403);
            echo json_encode(['success' => false, 'message' => 'You are not part of this project']);
            exit;
        }
    }

    $q = $pdo->prepare('SELECT pf.id, pf.file_name, pf.file_path, pf.created_at, u.name AS uploader_name
                        FROM project_files pf
                        JOIN users u ON pf.user_id = u.id
                        WHERE pf.project_id = ?
                        ORDER BY pf.created_at DESC');
    $q->execute([$projectId]);
    $files = $q->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode(['success' => true, 'files' => $files]);
} catch (PDOException $e) {
    error_log('get_project_files error: ' . $e->getMessage());
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database error while loading files']);
}
