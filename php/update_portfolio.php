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

$id          = isset($input['id']) ? (int)$input['id'] : 0;
$title       = trim($input['title'] ?? '');
$description = trim($input['description'] ?? '');
$category    = trim($input['category'] ?? '');
$tags        = trim($input['tags'] ?? '');
$visibility  = trim($input['visibility'] ?? 'public');

if ($id <= 0) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid portfolio item']);
    exit;
}

if ($visibility !== 'public' && $visibility !== 'private') {
    $visibility = 'public';
}

try {
    // Ensure the item belongs to the current user
    $stmt = $pdo->prepare('SELECT id FROM portfolio_items WHERE id = ? AND user_id = ? LIMIT 1');
    $stmt->execute([$id, $_SESSION['user_id']]);
    if (!$stmt->fetch()) {
        http_response_code(403);
        echo json_encode(['success' => false, 'message' => 'You do not own this item']);
        exit;
    }

    $upd = $pdo->prepare('UPDATE portfolio_items SET title = ?, description = ?, category = ?, tags = ?, visibility = ? WHERE id = ?');
    $upd->execute([$title, $description, $category, $tags, $visibility, $id]);

    echo json_encode([
        'success' => true,
        'message' => 'Portfolio item updated',
        'item' => [
            'id' => $id,
            'title' => $title,
            'description' => $description,
            'category' => $category,
            'tags' => $tags,
            'visibility' => $visibility
        ]
    ]);
} catch (PDOException $e) {
    error_log('update_portfolio error: ' . $e->getMessage());
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database error while updating item']);
}
