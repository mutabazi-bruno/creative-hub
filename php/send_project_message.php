<?php
session_start();
require_once 'config.php';
header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Not logged in']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);

$projectId = isset($input['project_id']) ? (int)$input['project_id'] : 0;
$message   = isset($input['message']) ? trim($input['message']) : '';

if ($projectId <= 0 || $message === '') {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Project and message are required']);
    exit;
}

try {
    // Ensure the user is at least a member of the project
    $stmt = $pdo->prepare('SELECT id FROM project_members WHERE project_id = ? AND user_id = ? LIMIT 1');
    $stmt->execute([$projectId, $_SESSION['user_id']]);
    if (!$stmt->fetch()) {
        // Allow creator to post even if not in members table
        $check = $pdo->prepare('SELECT id FROM projects WHERE id = ? AND creator_id = ? LIMIT 1');
        $check->execute([$projectId, $_SESSION['user_id']]);
        if (!$check->fetch()) {
            http_response_code(403);
            echo json_encode(['success' => false, 'message' => 'You are not part of this project']);
            exit;
        }
    }

    $ins = $pdo->prepare('INSERT INTO project_messages (project_id, user_id, message, created_at) VALUES (?, ?, ?, NOW())');
    $ins->execute([$projectId, $_SESSION['user_id'], $message]);

    echo json_encode(['success' => true, 'message' => 'Message posted']);
} catch (PDOException $e) {
    error_log('send_project_message error: ' . $e->getMessage());
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database error while sending project message']);
}
