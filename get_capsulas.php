<?php
header('Content-Type: application/json; charset=utf-8');
if (isset($_GET['sid']) && $_GET['sid']) { session_id($_GET['sid']); }
session_start();
require 'conexion.php';
/* 
// Permitir respaldo por parámetro si la sesión aún no está disponible */
$usuario_id = 0;
if (isset($_SESSION['user']['id'])) {
  $usuario_id = (int)$_SESSION['user']['id'];
} elseif (isset($_GET['user_id'])) {
  $usuario_id = (int)$_GET['user_id'];
} elseif (isset($_POST['user_id'])) {
  $usuario_id = (int)$_POST['user_id'];
} elseif (isset($_GET['email'])) {
  $email = $_GET['email'];
  if ($email) {
    $stmtU = $conn->prepare("SELECT id FROM usuarios WHERE email = ?");
    $stmtU->bind_param("s", $email);
    $stmtU->execute();
    $resU = $stmtU->get_result();
    if ($rowU = $resU->fetch_assoc()) { $usuario_id = (int)$rowU['id']; }
    $stmtU->close();
  }
}
if ($usuario_id <= 0) {
  echo json_encode(['success' => false, 'error' => 'No hay sesión activa']);
  exit;
}
$sql = "SELECT c.id, c.titulo, c.contenido, c.fecha_apertura, 
               GROUP_CONCAT(a.ruta) AS rutas,
               GROUP_CONCAT(a.nombre_original) AS nombres,
               GROUP_CONCAT(a.tipo) AS tipos
        FROM capsulas c
        LEFT JOIN archivos a ON c.id = a.capsula_id
        WHERE c.usuario_id = ?
        GROUP BY c.id
        ORDER BY c.fecha_creacion DESC";

$stmt = $conn->prepare($sql);
$stmt->bind_param("i", $usuario_id);
$stmt->execute();
$result = $stmt->get_result();

$capsulas = [];
while ($row = $result->fetch_assoc()) {
  $files = [];
  if ($row['rutas']) {
    $rutas = explode(',', $row['rutas']);
    $nombres = explode(',', $row['nombres']);
    $tipos = explode(',', $row['tipos']);
    $base = str_replace('\\','/', __DIR__);
    for ($i = 0; $i < count($rutas); $i++) {
      $abs = str_replace('\\','/', $rutas[$i]);
      $url = (strpos($abs, $base.'/') === 0) ? substr($abs, strlen($base) + 1) : $abs;
      $files[] = [
        'url' => $url,
        'name' => $nombres[$i],
        'type' => $tipos[$i]
      ];
    }
  }
  $capsulas[] = [
    'id' => (int)$row['id'],
    'title' => $row['titulo'],
    'content' => $row['contenido'],
    'date' => $row['fecha_apertura'],
    'files' => $files
  ];
}

echo json_encode(['success' => true, 'capsulas' => $capsulas]);
?>
