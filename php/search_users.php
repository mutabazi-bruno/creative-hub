<?php
session_start();
require_once 'config.php';
header('Content-Type: application/json');

$q = trim($_GET['q'] ?? '');
$country = trim($_GET['country'] ?? '');

$cond = [];
$params = [];
if ($q) {
  $cond[] = "(name LIKE ? OR skills LIKE ? OR city LIKE ?)";
  $params = array_fill(0, 3, "%$q%");
}
if ($country) {
  $cond[] = "country = ?";
  $params[] = $country;
}
$sql = "SELECT id, name, country, city, skills, profile_picture FROM users";
if ($cond) $sql .= " WHERE " . implode(' AND ', $cond);
$sql .= " LIMIT 50";

$stmt = $pdo->prepare($sql);
$stmt->execute($params);
$users = $stmt->fetchAll();

echo json_encode(['success' => true, 'users' => $users]);
?>