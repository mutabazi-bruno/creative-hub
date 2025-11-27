<?php
session_start();
require_once 'config.php';

if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Not logged in']);
    exit;
}

ini_set('post_max_size', '8M');
ini_set('upload_max_filesize', '8M');

$bio       = trim($_POST['bio']    ?? '');
$city      = trim($_POST['city']   ?? '');
$skills    = trim($_POST['skills'] ?? '');
$isPrivate = isset($_POST['is_private']) ? 1 : 0;

$avatarDir = __DIR__ . '/../assets/avatars/';
if (!is_dir($avatarDir)) mkdir($avatarDir, 0775, true);

$picturePath = null;
if (!empty($_FILES['picture']['name']) && $_FILES['picture']['error'] === UPLOAD_ERR_OK) {
    $allowed = ['jpg','jpeg','png','gif'];
    $ext     = strtolower(pathinfo($_FILES['picture']['name'], PATHINFO_EXTENSION));
    if (in_array($ext, $allowed)) {
        $filename    = $_SESSION['user_id'] . '_' . time() . '.' . $ext;
        $destination = $avatarDir . $filename;
        if (move_uploaded_file($_FILES['picture']['tmp_name'], $destination)) {
            $picturePath = 'assets/avatars/' . $filename;
        }
    }
}

$stmt = $pdo->prepare(
    "UPDATE users SET bio = ?, city = ?, skills = ?, is_private = ?" .
    ($picturePath ? ", profile_picture = ?" : "") .
    " WHERE id = ?"
);
$params = [$bio, $city, $skills, $isPrivate];
if ($picturePath) $params[] = $picturePath;
$params[] = $_SESSION['user_id'];
$stmt->execute($params);

echo json_encode([
    'success' => true,
    'message' => 'Profile updated',
    'profile_picture' => $picturePath
]);
?>