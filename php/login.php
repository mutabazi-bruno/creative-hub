<?php
require_once 'config.php';
session_start();

$identifier = trim($_POST['identifier'] ?? $_POST['email'] ?? '');
$password   = $_POST['password'] ?? '';

if (!$identifier || !$password) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Email/username and password are required']);
    exit;
}

// First, check if this is an admin login
try {
    $stmt = $pdo->prepare("SELECT id, name, username, email, password FROM admins WHERE email = ? OR username = ? LIMIT 1");
    $stmt->execute([$identifier, $identifier]);
    $admin = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if ($admin && password_verify($password, $admin['password'])) {
        // Admin login successful
        $_SESSION['user_id']   = $admin['id'];
        $_SESSION['user_name'] = $admin['name'];
        $_SESSION['is_admin']  = true;
        
        echo json_encode([
            'success'   => true,
            'message'   => 'Admin login successful',
            'name'      => $admin['name'],
            'user_id'   => (int) $admin['id'],
            'is_admin'  => true
        ]);
        exit;
    }
} catch (PDOException $e) {
    error_log('Admin table check failed: ' . $e->getMessage());
}

// If not admin, check regular users table
try {
    $stmt = $pdo->prepare("SELECT id, name, password, is_admin, is_suspended, is_active, email_verified, verification_token FROM users WHERE email = ? OR username = ? LIMIT 1");
    $stmt->execute([$identifier, $identifier]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);
} catch (PDOException $e) {
    if (strpos($e->getMessage(), 'Unknown column') !== false) {
        // Backwards compatibility for databases that haven't been migrated yet
        error_log('users table missing admin columns, falling back: ' . $e->getMessage());
        $stmt = $pdo->prepare("SELECT id, name, password FROM users WHERE email = ? OR username = ? LIMIT 1");
        $stmt->execute([$identifier, $identifier]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);
        if ($user) {
            $user['is_admin']      = 0;
            $user['is_suspended']  = 0;
            $user['is_active']     = 1;
            $user['email_verified']= 1;
        }
    } else {
        throw $e;
    }
}

if ($user && password_verify($password, $user['password'])) {
    if (!empty($user['is_suspended'])) {
        http_response_code(403);
        echo json_encode([
            'success' => false,
            'message' => 'Your account is suspended. Please contact support.'
        ]);
        exit;
    }

    if (isset($user['is_active']) && (int)$user['is_active'] === 0) {
        http_response_code(403);
        echo json_encode([
            'success' => false,
            'message' => 'Your account is deactivated. Contact support to restore it.'
        ]);
        exit;
    }

    $_SESSION['user_id']   = $user['id'];
    $_SESSION['user_name'] = $user['name'];
    echo json_encode([
        'success'   => true,
        'message'   => 'Login successful',
        'name'      => $user['name'],
        'user_id'   => (int) $user['id'],
        'is_admin'  => (bool) $user['is_admin']
    ]);
} else {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Invalid credentials']);
}
?>