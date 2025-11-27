<?php
session_start();
require_once 'config.php';
header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Not logged in']);
    exit;
}

$projectId = isset($_POST['project_id']) ? (int)$_POST['project_id'] : 0;

if ($projectId <= 0) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid project']);
    exit;
}

// Ensure user is member or creator
try {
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

    if (empty($_FILES['project_file']['name']) || $_FILES['project_file']['error'] !== UPLOAD_ERR_OK) {
        echo json_encode(['success' => false, 'message' => 'Please choose a file to upload']);
        exit;
    }

    $allowedExt = ['pdf','doc','docx','ppt','pptx','zip','rar','jpg','jpeg','png','mp4','webm'];
    $maxSize    = 30 * 1024 * 1024; // 30MB

    $ext = strtolower(pathinfo($_FILES['project_file']['name'], PATHINFO_EXTENSION));
    if (!in_array($ext, $allowedExt, true)) {
        echo json_encode(['success' => false, 'message' => 'Invalid file type for project upload']);
        exit;
    }

    if ($_FILES['project_file']['size'] > $maxSize) {
        echo json_encode(['success' => false, 'message' => 'File too large (max 30MB)']);
        exit;
    }

    $dir = __DIR__ . '/../assets/projects/';
    if (!is_dir($dir)) {
        mkdir($dir, 0755, true);
    }

    $filename    = $projectId . '_' . $_SESSION['user_id'] . '_' . time() . '_' . uniqid() . '.' . $ext;
    $destination = $dir . $filename;

    if (!move_uploaded_file($_FILES['project_file']['tmp_name'], $destination)) {
        echo json_encode(['success' => false, 'message' => 'Failed to store uploaded file']);
        exit;
    }

    $filePath  = 'assets/projects/' . $filename;
    $origName  = basename($_FILES['project_file']['name']);

    $ins = $pdo->prepare('INSERT INTO project_files (project_id, user_id, file_name, file_path, created_at) VALUES (?, ?, ?, ?, NOW())');
    $ins->execute([$projectId, $_SESSION['user_id'], $origName, $filePath]);

    echo json_encode(['success' => true, 'message' => 'File uploaded successfully']);
} catch (PDOException $e) {
    error_log('upload_project_file error: ' . $e->getMessage());
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database error while uploading file']);
}
