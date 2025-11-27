<?php
// Contact form handler
header('Content-Type: application/json');

// Get form data
$name = filter_input(INPUT_POST, 'name', FILTER_SANITIZE_STRING);
$email = filter_input(INPUT_POST, 'email', FILTER_SANITIZE_EMAIL);
$message = filter_input(INPUT_POST, 'message', FILTER_SANITIZE_STRING);

// Validate data
$errors = [];

if (empty($name)) {
    $errors[] = 'Name is required';
}

if (empty($email) || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors[] = 'Valid email is required';
}

if (empty($message)) {
    $errors[] = 'Message is required';
}

// If there are errors, return them
if (!empty($errors)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'errors' => $errors]);
    exit;
}

// Here you would typically:
// 1. Save to database
// 2. Send email notification
// 3. Integrate with CRM system

// For now, just return success
echo json_encode([
    'success' => true, 
    'message' => 'Thank you for your message! We will get back to you soon.'
]);

// Example email sending (uncomment and configure)
/*
$to = "hello@creativehub.africa";
$subject = "New Contact Form Submission from Creative Hub";
$body = "Name: $name\nEmail: $email\n\nMessage:\n$message";
$headers = "From: $email";

mail($to, $subject, $body, $headers);
*/
?>