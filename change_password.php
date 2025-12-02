<?php
header('Content-Type: application/json; charset=utf-8');
session_start();
require 'conexion.php';

if (!isset($_SESSION['user']) || !isset($_SESSION['user']['email'])) {
  echo json_encode(["success"=>false, "error"=>"No hay sesión activa"]); exit;
}

$email = $_SESSION['user']['email'];
$old = $_POST['old_password'] ?? '';
$new = $_POST['new_password'] ?? '';
if (!$old || !$new) { echo json_encode(["success"=>false, "error"=>"Faltan datos"]); exit; }

$stmt = $conn->prepare('SELECT id, password FROM usuarios WHERE email = ?');
$stmt->bind_param('s', $email);
$stmt->execute();
$res = $stmt->get_result();
$row = $res->fetch_assoc();
if (!$row) { echo json_encode(["success"=>false, "error"=>"Usuario no encontrado"]); exit; }

if (!password_verify($old, $row['password'])) {
  echo json_encode(["success"=>false, "error"=>"Contraseña anterior incorrecta"]); exit;
}

$hash = password_hash($new, PASSWORD_BCRYPT);
$stmt2 = $conn->prepare('UPDATE usuarios SET password = ? WHERE id = ?');
$stmt2->bind_param('si', $hash, $row['id']);
if ($stmt2->execute()) {
  echo json_encode(["success"=>true]);
} else {
  echo json_encode(["success"=>false, "error"=>"No se pudo actualizar"]);
}
$stmt2->close();
$stmt->close();
$conn->close();
?>
