<?php
session_start();
require_once 'config.php';

if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Not logged in']);
    exit;
}

$title       = trim($_POST['title'] ?? '');
$description = trim($_POST['description'] ?? '');
$category    = trim($_POST['category'] ?? '');
$skill_level = trim($_POST['skill_level'] ?? '');
$resource_url = trim($_POST['resource_url'] ?? '');
$isPrivate = isset($_POST['is_private']) ? 1 : 0;

if (empty($title) || empty($description) || empty($category) || empty($skill_level)) {
    echo json_encode(['success' => false, 'message' => 'Please fill all required fields']);
    exit;
}

// Handle optional file upload
$filePath = null;
if (!empty($_FILES['resource_file']['name']) && $_FILES['resource_file']['error'] === UPLOAD_ERR_OK) {
    $allowedExt = ['pdf','doc','docx','ppt','pptx','zip','rar','jpg','jpeg','png','mp4','webm'];
    $maxSize    = 20 * 1024 * 1024; // 20MB

    $ext = strtolower(pathinfo($_FILES['resource_file']['name'], PATHINFO_EXTENSION));
    if (!in_array($ext, $allowedExt, true)) {
        echo json_encode(['success' => false, 'message' => 'Invalid file type for resource upload']);
        exit;
    }

    if ($_FILES['resource_file']['size'] > $maxSize) {
        echo json_encode(['success' => false, 'message' => 'File too large (max 20MB)']);
        exit;
    }

    $dir = __DIR__ . '/../assets/resources/';
    if (!is_dir($dir)) {
        mkdir($dir, 0755, true);
    }

    $filename    = $_SESSION['user_id'] . '_' . time() . '_' . uniqid() . '.' . $ext;
    $destination = $dir . $filename;

    if (!move_uploaded_file($_FILES['resource_file']['tmp_name'], $destination)) {
        echo json_encode(['success' => false, 'message' => 'Failed to save uploaded file']);
        exit;
    }

    $filePath = 'assets/resources/' . $filename;
}

if (!$resource_url && !$filePath) {
    echo json_encode(['success' => false, 'message' => 'Provide a URL or upload a file']);
    exit;
}

$stmt = $pdo->prepare(
    "INSERT INTO learning_resources (contributor_id, title, description, category, skill_level, resource_url, file_path, is_private, created_at) 
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())"
);
$stmt->execute([$_SESSION['user_id'], $title, $description, $category, $skill_level, $resource_url, $filePath, $isPrivate]);

echo json_encode(['success' => true, 'message' => 'Resource shared successfully']);
?>