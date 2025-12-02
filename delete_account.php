<?php
header('Content-Type: application/json; charset=utf-8');
session_start();
require 'conexion.php';

if (!isset($_SESSION['user']) || !isset($_SESSION['user']['email'])) {
  echo json_encode(["success"=>false, "error"=>"No hay sesión activa"]); exit;
}
$email = $_SESSION['user']['email'];
$pwd = $_POST['password'] ?? '';
if (!$pwd) { echo json_encode(["success"=>false, "error"=>"Falta contraseña"]); exit; }

// Obtener usuario y validar contraseña
$stmt = $conn->prepare('SELECT id, password FROM usuarios WHERE email = ?');
$stmt->bind_param('s', $email);
$stmt->execute();
$res = $stmt->get_result();
$row = $res->fetch_assoc();
if (!$row) { echo json_encode(["success"=>false, "error"=>"Usuario no encontrado"]); exit; }
if (!password_verify($pwd, $row['password'])) { echo json_encode(["success"=>false, "error"=>"Contraseña incorrecta"]); exit; }
$userId = (int)$row['id'];

// Borrar cápsulas del usuario si existe relación
// Nota: Ajusta nombres de columnas/relaciones a tu esquema
@mysqli_query($conn, "DELETE FROM capsulas WHERE usuario_id = $userId");

// Borrar usuario
$stmt2 = $conn->prepare('DELETE FROM usuarios WHERE id = ?');
$stmt2->bind_param('i', $userId);
if ($stmt2->execute()) {
  unset($_SESSION['user']);
  echo json_encode(["success"=>true]);
} else {
  echo json_encode(["success"=>false, "error"=>"No se pudo eliminar la cuenta"]);
}
$stmt2->close();
$stmt->close();
$conn->close();
?>
