<?php


$requested_file = $_SERVER['REQUEST_URI'];

if (strpos($requested_file, '?') !== false) {
    $requested_file = substr($requested_file, 0, strpos($requested_file, '?'));
}

if ($requested_file === '/' || $requested_file === '') {
    $requested_file = '/index.html';
}

$file_path = __DIR__ . $requested_file;
$real_path = realpath($file_path);
$real_dir = realpath(__DIR__);

if ($real_path === false || strpos($real_path, $real_dir) !== 0) {
    http_response_code(404);
    echo "404 Not Found";
    exit;
}

if (!file_exists($file_path)) {
    http_response_code(404);
    echo "404 Not Found";
    exit;
}

if (is_dir($file_path)) {
    $file_path = $file_path . '/index.html';
    if (!file_exists($file_path)) {
        http_response_code(404);
        echo "404 Not Found";
        exit;
    }
}

$mime_types = [
    'html' => 'text/html',
    'css' => 'text/css',
    'js' => 'application/javascript',
    'json' => 'application/json',
    'png' => 'image/png',
    'jpg' => 'image/jpeg',
    'gif' => 'image/gif',
    'svg' => 'image/svg+xml',
    'ico' => 'image/x-icon',
];

$file_extension = strtolower(pathinfo($file_path, PATHINFO_EXTENSION));
$content_type = $mime_types[$file_extension] ?? 'application/octet-stream';

header('Content-Type: ' . $content_type);
header('Cache-Control: public, max-age=3600');

readfile($file_path);
exit;
?>
