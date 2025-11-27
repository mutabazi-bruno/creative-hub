<?php
require_once 'config.php';

$accessKey = $_GET['key'] ?? '';
if ($accessKey !== 'setup-admin') {
    http_response_code(403);
    echo 'Unauthorized. Append ?key=setup-admin to run this setup script.';
    exit;
}

$username = 'mutabazi';
$name     = 'Platform Admin';
$email    = 'mutabazi@creativehub.africa';
$password = 'mutaadmin@12345';
$country  = 'Rwanda';

try {
    $hash = password_hash($password, PASSWORD_DEFAULT);

    $pdo->beginTransaction();
    $stmt = $pdo->prepare("SELECT id FROM users WHERE username = ? OR email = ? LIMIT 1");
    $stmt->execute([$username, $email]);
    $existing = $stmt->fetch(PDO::FETCH_ASSOC);

    if ($existing) {
        $stmt = $pdo->prepare("UPDATE users SET username = ?, name = ?, email = ?, country = ?, password = ?, is_admin = 1, is_suspended = 0 WHERE id = ?");
        $stmt->execute([$username, $name, $email, $country, $hash, $existing['id']]);
        $userId = $existing['id'];
        $action = 'updated';
    } else {
        $stmt = $pdo->prepare("INSERT INTO users (username, name, email, country, password, is_admin, is_suspended, created_at) VALUES (?, ?, ?, ?, ?, 1, 0, NOW())");
        $stmt->execute([$username, $name, $email, $country, $hash]);
        $userId = $pdo->lastInsertId();
        $action = 'created';
    }
    $pdo->commit();

    echo "Admin user {$action} successfully.<br>";
    echo "Username: {$username}<br>";
    echo "Password: {$password}<br>";
    echo "User ID: {$userId}<br>";
    echo "Please delete php/create_admin_user.php after running this script.";
} catch (PDOException $e) {
    $pdo->rollBack();
    http_response_code(500);
    echo 'Error creating admin: ' . htmlspecialchars($e->getMessage());
}

