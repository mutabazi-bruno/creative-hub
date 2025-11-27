<?php
require_once 'config.php';

// Create a test admin with known credentials
$username = 'admin';
$email = 'admin@test.com';
$name = 'Test Admin';
$password = 'admin123'; // Plain text password
$hashed = password_hash($password, PASSWORD_DEFAULT);

try {
    // Check if admin already exists
    $stmt = $pdo->prepare("SELECT id FROM admins WHERE username = ? OR email = ?");
    $stmt->execute([$username, $email]);
    $existing = $stmt->fetch();
    
    if ($existing) {
        echo "Admin already exists. Updating password...<br>";
        $stmt = $pdo->prepare("UPDATE admins SET password = ?, name = ? WHERE username = ? OR email = ?");
        $stmt->execute([$hashed, $name, $username, $email]);
        echo "Password updated successfully!<br>";
    } else {
        echo "Creating new admin...<br>";
        $stmt = $pdo->prepare("INSERT INTO admins (username, email, name, password) VALUES (?, ?, ?, ?)");
        $stmt->execute([$username, $email, $name, $hashed]);
        echo "Admin created successfully!<br>";
    }
    
    echo "<br><strong>Test Admin Credentials:</strong><br>";
    echo "Username: <strong>admin</strong><br>";
    echo "Email: <strong>admin@test.com</strong><br>";
    echo "Password: <strong>admin123</strong><br>";
    echo "<br>Hashed password: " . $hashed . "<br>";
    
    // Also show what's currently in the admins table
    echo "<br><strong>Current admins in database:</strong><br>";
    $stmt = $pdo->query("SELECT id, username, email, name, created_at FROM admins");
    $admins = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    echo "<pre>";
    print_r($admins);
    echo "</pre>";
    
} catch (PDOException $e) {
    echo "Error: " . $e->getMessage();
}
?>
