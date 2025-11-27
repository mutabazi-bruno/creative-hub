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
    // Ensure the user is at least a member of the project
    $stmt = $pdo->prepare('SELECT id FROM project_members WHERE project_id = ? AND user_id = ? LIMIT 1');
    $stmt->execute([$projectId, $_SESSION['user_id']]);
    if (!$stmt->fetch()) {
        // Allow creator to see chat even if not in members table
        $check = $pdo->prepare('SELECT id FROM projects WHERE id = ? AND creator_id = ? LIMIT 1');
        $check->execute([$projectId, $_SESSION['user_id']]);
        if (!$check->fetch()) {
            http_response_code(403);
            echo json_encode(['success' => false, 'message' => 'You are not part of this project']);
            exit;
        }
    }

    $q = $pdo->prepare('SELECT pm.id, pm.message, pm.created_at, u.name AS sender_name
                        FROM project_messages pm
                        JOIN users u ON pm.user_id = u.id
                        WHERE pm.project_id = ?
                        ORDER BY pm.created_at ASC');
    $q->execute([$projectId]);
    $messages = $q->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode(['success' => true, 'messages' => $messages]);
} catch (PDOException $e) {
    error_log('get_project_messages error: ' . $e->getMessage());
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database error while loading project messages']);
}
