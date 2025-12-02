<?php
header('Content-Type: application/json');
include 'conexion.php';

$email = $_POST['email'] ?? '';
$password = $_POST['password'] ?? '';

if (!$email || !$password) {
  echo json_encode(["success" => false, "error" => "Faltan datos"]);
  exit;
}

$stmt = $conn->prepare("SELECT id, nombre, password FROM usuarios WHERE email = ?");
$stmt->bind_param("s", $email);
$stmt->execute();
$result = $stmt->get_result();
$user = $result->fetch_assoc();

if ($user && password_verify($password, $user['password'])) {
  session_start();
  $_SESSION['user'] = ["id" => $user['id'], "nombre" => $user['nombre'], "email" => $email];
   session_write_close();
  echo json_encode(["success" => true, "user" => $_SESSION['user'], "sid" => session_id()]);
} else {
  echo json_encode(["success" => false, "error" => "Correo o contraseña incorrectos"]);
}

$stmt->close();
$conn->close();
?>
