<?php
session_start();
require 'conexion.php';

$userId = isset($_SESSION['user']['id']) ? (int)$_SESSION['user']['id'] : 0;
if ($userId <= 0) {
  http_response_code(403);
  header('Content-Type: text/plain; charset=utf-8');
  echo 'No hay sesión activa';
  exit;
}

$id = isset($_GET['id']) ? (int)$_GET['id'] : (isset($_POST['id']) ? (int)$_POST['id'] : 0);
if ($id <= 0) {
  http_response_code(400);
  header('Content-Type: text/plain; charset=utf-8');
  echo 'ID inválido';
  exit;
}

$stmt = $conn->prepare('SELECT usuario_id, titulo FROM capsulas WHERE id = ?');
$stmt->bind_param('i', $id);
$stmt->execute();
$res = $stmt->get_result();
if (!$res || $res->num_rows === 0) {
  http_response_code(404);
  header('Content-Type: text/plain; charset=utf-8');
  echo 'Cápsula no encontrada';
  exit;
}
$cap = $res->fetch_assoc();
if ((int)$cap['usuario_id'] !== $userId) {
  http_response_code(403);
  header('Content-Type: text/plain; charset=utf-8');
  echo 'No autorizado';
  exit;
}
$stmt->close();

$stmt2 = $conn->prepare('SELECT nombre_original, ruta FROM archivos WHERE capsula_id = ?');
$stmt2->bind_param('i', $id);
$stmt2->execute();
$filesRes = $stmt2->get_result();
$files = [];
while ($row = $filesRes->fetch_assoc()) {
  $files[] = $row;
}
$stmt2->close();

if (!count($files)) {
  http_response_code(404);
  header('Content-Type: text/plain; charset=utf-8');
  echo 'La cápsula no tiene archivos';
  exit;
}

if (!class_exists('ZipArchive')) {
  http_response_code(500);
  header('Content-Type: text/plain; charset=utf-8');
  echo 'ZipArchive no está disponible en el servidor';
  exit;
}

$zip = new ZipArchive();
$tmp = tempnam(sys_get_temp_dir(), 'capzip');
if ($zip->open($tmp, ZipArchive::CREATE | ZipArchive::OVERWRITE) !== true) {
  http_response_code(500);
  header('Content-Type: text/plain; charset=utf-8');
  echo 'No se pudo crear el ZIP';
  exit;
}

$used = [];
foreach ($files as $f) {
  $path = $f['ruta'];
  $name = $f['nombre_original'] ?: basename($path);
  $name = basename($name);
  $key = strtolower($name);
  if (isset($used[$key])) {
    $used[$key]++;
    $parts = pathinfo($name);
    $name = ($parts['filename'] ?? 'archivo') . '_' . $used[$key] . (isset($parts['extension']) ? '.' . $parts['extension'] : '');
    $key = strtolower($name);
  } else {
    $used[$key] = 1;
  }
  if ($path && file_exists($path)) {
    $zip->addFile($path, $name);
  }
}
$zip->close();

$safeTitle = preg_replace('/[^a-zA-Z0-9_\-]/', '_', (string)$cap['titulo']);
$fname = 'capsula_' . $id . ($safeTitle ? '_' . $safeTitle : '') . '.zip';

header('Content-Type: application/zip');
header('Content-Length: ' . filesize($tmp));
header('Content-Disposition: attachment; filename="' . $fname . '"');
header('X-Accel-Buffering: no');
readfile($tmp);
@unlink($tmp);
exit;