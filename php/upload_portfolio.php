<?php
session_start();
require_once 'config.php';

error_reporting(E_ALL);
ini_set('display_errors', 1);
ini_set('upload_max_filesize', '50M');
ini_set('post_max_size', '50M');
ini_set('max_execution_time', 300);

header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Not logged in']);
    exit;
}

if (!isset($_FILES['portfolio_file']) || $_FILES['portfolio_file']['error'] !== UPLOAD_ERR_OK) {
    $errorMessage = 'Upload failed: ';
    switch ($_FILES['portfolio_file']['error'] ?? 4) {
        case UPLOAD_ERR_INI_SIZE:
        case UPLOAD_ERR_FORM_SIZE:
            $errorMessage .= 'File too large.';
            break;
        case UPLOAD_ERR_PARTIAL:
            $errorMessage .= 'Upload incomplete.';
            break;
        case UPLOAD_ERR_NO_FILE:
            $errorMessage .= 'No file selected.';
            break;
        default:
            $errorMessage .= 'Unknown error.';
    }
    echo json_encode(['success' => false, 'message' => $errorMessage]);
    exit;
}

$file = $_FILES['portfolio_file'];
$title = trim($_POST['title'] ?? '');
$description = trim($_POST['description'] ?? '');
$category = trim($_POST['category'] ?? 'other');
$tags = trim($_POST['tags'] ?? '');
$allowedImageTypes = ['jpg', 'jpeg', 'png', 'gif', 'webp'];
$allowedVideoTypes = ['mp4', 'webm', 'mov', 'avi'];
$ext = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));

if (!in_array($ext, array_merge($allowedImageTypes, $allowedVideoTypes))) {
    echo json_encode([
        'success' => false, 
        'message' => 'Invalid file type. Allowed: ' . implode(', ', array_merge($allowedImageTypes, $allowedVideoTypes))
    ]);
    exit;
}

$fileType = in_array($ext, $allowedImageTypes) ? 'image' : 'video';
$portfolioDir = __DIR__ . '/../assets/portfolio/';
if (!is_dir($portfolioDir)) {
    if (!mkdir($portfolioDir, 0755, true)) {
        echo json_encode(['success' => false, 'message' => 'Failed to create portfolio directory']);
        exit;
    }
}

$filename = $_SESSION['user_id'] . '_' . time() . '_' . uniqid() . '.' . $ext;
$destination = $portfolioDir . $filename;
if (!move_uploaded_file($file['tmp_name'], $destination)) {
    echo json_encode(['success' => false, 'message' => 'Failed to save file to server']);
    exit;
}

$filePath = 'assets/portfolio/' . $filename;
if (empty($title)) {
    $title = pathinfo($file['name'], PATHINFO_FILENAME);
}

try {
    $stmt = $pdo->prepare(
        "INSERT INTO portfolio_items (user_id, file_path, file_type, title, description, category, tags, visibility, uploaded_at) 
         VALUES (?, ?, ?, ?, ?, ?, ?, 'public', NOW())"
    );
    
    $stmt->execute([
        $_SESSION['user_id'], 
        $filePath, 
        $fileType, 
        $title, 
        $description, 
        $category, 
        $tags
    ]);
    
    $itemId = $pdo->lastInsertId();
    
    echo json_encode([
        'success' => true,
        'message' => 'Portfolio item uploaded successfully!',
        'item' => [
            'id' => $itemId,
            'file_path' => $filePath,
            'file_type' => $fileType,
            'title' => $title,
            'description' => $description,
            'category' => $category
        ]
    ]);
    
} catch (PDOException $e) {
    unlink($destination);
    
    echo json_encode([
        'success' => false, 
        'message' => 'Database error: ' . $e->getMessage()
    ]);
}
?>