<?php
require_once 'config.php';

$stmt = $pdo->prepare(
  "SELECT portfolio_items.id, file_path, file_type, title, uploaded_at, users.name AS user_name
   FROM portfolio_items
   JOIN users ON users.id = portfolio_items.user_id
   WHERE visibility = 'public'
   ORDER BY uploaded_at DESC
   LIMIT 12"
);
$stmt->execute();
$items = $stmt->fetchAll();

echo json_encode(['success' => true, 'items' => $items]);