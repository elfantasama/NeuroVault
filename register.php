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
  $_SESSION['user'] = ["nombre" => $nombre, "email" => $email];
  echo json_encode(["success" => true]);
} else {
  echo json_encode(["success" => false, "error" => "Error al registrar"]);
}

$stmt->close();
$conn->close();


//Guardar el contendo de la capsula del tiempo//que funcione porfavor🥺

$nombre = $_POST['nombre de capsula'] ?? '';
$descripcion = $_POST['descripción'] ?? '';
$contenido = $_POST['contenido'] ?? '';
$archivos = $_POST['pdf,doc,dia,json,html,css,js,php,py,sql,docx,pptx,exe'] ?? '';
$videos = $_POST['mlt,mp3,mp4']
$imagenes = $_POST['png,jpg'] ?? '';
 







?>
