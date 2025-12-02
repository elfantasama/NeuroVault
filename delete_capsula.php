<?php
header('Content-Type: application/json');
session_start();
require 'conexion.php';

if (!isset($_SESSION['user']['id'])) {
  echo json_encode(['success' => false, 'error' => 'No hay sesión activa']);
  exit;
}

$id = isset($_POST['id']) ? intval($_POST['id']) : 0;
if ($id <= 0) {
  echo json_encode(['success' => false, 'error' => 'ID inválido']);
  exit;
} 

$stmt = $conn->prepare("SELECT usuario_id FROM capsulas WHERE id = ?");
$stmt->bind_param("i", $id);
$stmt->execute();
$res = $stmt->get_result();
if (!$res || $res->num_rows === 0) {
  echo json_encode(['success' => false, 'error' => 'Cápsula no encontrada']);
  exit;
}
$row = $res->fetch_assoc();
if ((int)$row['usuario_id'] !== (int)$_SESSION['user']['id']) {
  echo json_encode(['success' => false, 'error' => 'No autorizado']);
  exit;
}
$stmt->close();

$stmt2 = $conn->prepare("SELECT ruta FROM archivos WHERE capsula_id = ?");
$stmt2->bind_param("i", $id);
$stmt2->execute();
$r2 = $stmt2->get_result();
$paths = [];
while ($r = $r2->fetch_assoc()) { $paths[] = $r['ruta']; }
$stmt2->close();

$stmt3 = $conn->prepare("DELETE FROM capsulas WHERE id = ?");
$stmt3->bind_param("i", $id);
$ok = $stmt3->execute();
$stmt3->close();

foreach ($paths as $p) {
  if ($p && file_exists($p)) { @unlink($p); }
}

$conn->close();
echo json_encode(['success' => $ok]); 

