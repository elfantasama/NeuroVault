<?php
header('Content-Type: application/json');
include 'conexion.php';

$nombre = $_POST['nombre'] ?? '';
$email = $_POST['email'] ?? '';
$password = $_POST['password'] ?? '';

if (!$nombre || !$email || !$password) {
  echo json_encode(["success" => false, "error" => "Faltan datos"]);
  exit;
}

// Verificar si ya existe el usuario
$stmt = $conn->prepare("SELECT id FROM usuarios WHERE email = ?");
$stmt->bind_param("s", $email);
$stmt->execute();
$stmt->store_result();
if ($stmt->num_rows > 0) {
  echo json_encode(["success" => false, "error" => "El correo ya está registrado"]);
  exit;
}
$stmt->close();

// Insertar nuevo usuario
$hash = password_hash($password, PASSWORD_BCRYPT);
$stmt = $conn->prepare("INSERT INTO usuarios (nombre, email, password) VALUES (?, ?, ?)");
$stmt->bind_param("sss", $nombre, $email, $hash);

if ($stmt->execute()) {
  session_start();
  $user_id = $conn->insert_id;
  $_SESSION['user'] = ["id" => $user_id, "nombre" => $nombre, "email" => $email];
  session_write_close();
  echo json_encode(["success" => true, "user" => $_SESSION['user'], "sid" => session_id()]);
  exit;
} else {
  echo json_encode(["success" => false, "error" => "Error al registrar"]);
}

$stmt->close();

$conn->close();





// Fin: registro de usuario. Se eliminó lógica ajena de guardar cápsula para evitar respuestas JSON mezcladas.
?>
