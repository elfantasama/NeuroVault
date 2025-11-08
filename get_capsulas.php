<?php
session_start();
require 'conexion.php'; // tu archivo de conexión

if (!isset($_SESSION['user']['id'])) {
  echo json_encode(['success' => false, 'error' => 'No hay sesión activa']);
  exit;
}

$usuario_id = $_SESSION['user']['id']; // 👈 CAMBIO AQUÍ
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
    for ($i = 0; $i < count($rutas); $i++) {
      $files[] = [
        'url' => $rutas[$i],
        'name' => $nombres[$i],
        'type' => $tipos[$i]
      ];
    }
  }
  $capsulas[] = [
    'title' => $row['titulo'],
    'content' => $row['contenido'],
    'date' => $row['fecha_apertura'],
    'files' => $files
  ];
}

echo json_encode(['success' => true, 'capsulas' => $capsulas]);
?>
