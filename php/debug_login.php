<?php
require_once 'config.php';
session_start();

echo "<h2>Login Debug Tool</h2>";

// Show POST data
echo "<h3>POST Data Received:</h3>";
echo "<pre>";
print_r($_POST);
echo "</pre>";

$identifier = trim($_POST['identifier'] ?? $_POST['email'] ?? '');
$password   = $_POST['password'] ?? '';

echo "<h3>Processed Values:</h3>";
echo "Identifier: " . htmlspecialchars($identifier) . "<br>";
echo "Password: " . htmlspecialchars($password) . "<br><br>";

if (!$identifier || !$password) {
    echo "<strong style='color:red;'>ERROR: Missing identifier or password</strong>";
    exit;
}

// Check admins table
echo "<h3>Checking ADMINS table:</h3>";
try {
    $stmt = $pdo->prepare("SELECT id, name, username, email, password FROM admins WHERE email = ? OR username = ? LIMIT 1");
    $stmt->execute([$identifier, $identifier]);
    $admin = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if ($admin) {
        echo "<strong style='color:green;'>FOUND in admins table!</strong><br>";
        echo "<pre>";
        echo "ID: " . $admin['id'] . "\n";
        echo "Name: " . $admin['name'] . "\n";
        echo "Username: " . $admin['username'] . "\n";
        echo "Email: " . $admin['email'] . "\n";
        echo "Password Hash: " . $admin['password'] . "\n";
        echo "</pre>";
        
        // Test password verification
        $passwordMatch = password_verify($password, $admin['password']);
        echo "<strong>Password Verification: " . ($passwordMatch ? "<span style='color:green;'>SUCCESS ✓</span>" : "<span style='color:red;'>FAILED ✗</span>") . "</strong><br>";
        
        if ($passwordMatch) {
            echo "<br><strong style='color:green;'>LOGIN WOULD SUCCEED!</strong><br>";
            echo "Session would be set with:<br>";
            echo "- user_id: " . $admin['id'] . "<br>";
            echo "- user_name: " . $admin['name'] . "<br>";
            echo "- is_admin: true<br>";
        } else {
            echo "<br><strong style='color:red;'>LOGIN WOULD FAIL - Password doesn't match!</strong><br>";
        }
    } else {
        echo "<strong style='color:orange;'>NOT FOUND in admins table</strong><br>";
    }
} catch (PDOException $e) {
    echo "<strong style='color:red;'>ERROR: " . $e->getMessage() . "</strong><br>";
}

// Check users table
echo "<br><h3>Checking USERS table:</h3>";
try {
    $stmt = $pdo->prepare("SELECT id, name, username, email, password, is_admin FROM users WHERE email = ? OR username = ? LIMIT 1");
    $stmt->execute([$identifier, $identifier]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if ($user) {
        echo "<strong style='color:green;'>FOUND in users table!</strong><br>";
        echo "<pre>";
        echo "ID: " . $user['id'] . "\n";
        echo "Name: " . $user['name'] . "\n";
        echo "Username: " . ($user['username'] ?? 'N/A') . "\n";
        echo "Email: " . $user['email'] . "\n";
        echo "Is Admin: " . ($user['is_admin'] ?? 0) . "\n";
        echo "Password Hash: " . $user['password'] . "\n";
        echo "</pre>";
        
        // Test password verification
        $passwordMatch = password_verify($password, $user['password']);
        echo "<strong>Password Verification: " . ($passwordMatch ? "<span style='color:green;'>SUCCESS ✓</span>" : "<span style='color:red;'>FAILED ✗</span>") . "</strong><br>";
        
        if ($passwordMatch) {
            echo "<br><strong style='color:green;'>LOGIN WOULD SUCCEED!</strong><br>";
        }
    } else {
        echo "<strong style='color:orange;'>NOT FOUND in users table</strong><br>";
    }
} catch (PDOException $e) {
    echo "<strong style='color:red;'>ERROR: " . $e->getMessage() . "</strong><br>";
}

echo "<br><hr><br>";
echo "<h3>All Admins in Database:</h3>";
try {
    $stmt = $pdo->query("SELECT id, username, email, name FROM admins");
    $allAdmins = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo "<pre>";
    print_r($allAdmins);
    echo "</pre>";
} catch (PDOException $e) {
    echo "Error: " . $e->getMessage();
}
?>

<hr>
<h3>Test Login Form:</h3>
<form method="POST">
    <label>Username/Email:</label><br>
    <input type="text" name="identifier" value="admin"><br><br>
    <label>Password:</label><br>
    <input type="text" name="password" value="admin123"><br><br>
    <button type="submit">Test Login</button>
</form>
