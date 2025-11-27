<?php
session_start();
require_once 'config.php';

header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['success' => false, 'message' => 'Not logged in']);
    exit;
}

try {
    $stmt = $pdo->prepare("
        SELECT id, file_path, file_type, title, description, category, tags, visibility, uploaded_at 
        FROM portfolio_items 
        WHERE user_id = ? 
        ORDER BY uploaded_at DESC
    ");
    $stmt->execute([$_SESSION['user_id']]);
    $items = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Add cache busting to file paths
    foreach ($items as &$item) {
        $item['file_path'] = $item['file_path'] . '?t=' . strtotime($item['uploaded_at']);
    }
    
    echo json_encode([
        'success' => true, 
        'items' => $items,
        'count' => count($items)
    ]);
    
} catch (PDOException $e) {
    echo json_encode([
        'success' => false, 
        'message' => 'Database error: ' . $e->getMessage(),
        'items' => []
    ]);
}
?>