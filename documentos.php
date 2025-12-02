<?php
include 'conexion.php';

// Verificar que se haya pasado el ID de la cápsula
$id = $_GET['id'] ?? '';
if (!$id) {
  echo "<h3>⚠️ No se especificó ninguna cápsula.</h3>";
  exit;
}

// Buscar los datos de la cápsula
$stmt = $conn->prepare("SELECT * FROM capsulas WHERE id = ?");
$stmt->bind_param("i", $id);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 0) {
  echo "<h3>❌ No se encontró la cápsula.</h3>";
  exit;
}

$capsula = $result->fetch_assoc();

// Mostrar la información
echo "<h2> Cápsula del tiempo: {$capsula['nombre']}</h2>";
echo "<p><strong>Descripción:</strong> {$capsula['descripcion']}</p>";
echo "<p><strong>Contenido:</strong> {$capsula['contenido']}</p>";

// Mostrar archivo si existe
if (!empty($capsula['archivo']) && file_exists($capsula['archivo'])) {
  $ruta = htmlspecialchars($capsula['archivo']);
  echo "<h3>📄 Documento adjunto:</h3>";
  echo "<a href='$ruta' download>Descargar archivo</a><br>";

  // Si es PDF o imagen, mostrar vista previa
  $ext = strtolower(pathinfo($ruta, PATHINFO_EXTENSION));
  if (in_array($ext, ['png', 'jpg', 'jpeg', 'gif'])) {
    echo "<img src='$ruta' alt='Imagen de la cápsula' style='max-width:300px;display:block;margin-top:10px;'>";
  } elseif ($ext === 'pdf') {
    echo "<iframe src='$ruta' width='80%' height='500px' style='border:1px solid #ccc;'></iframe>";
  }
}

// Mostrar video si existe
if (!empty($capsula['video']) && file_exists($capsula['video'])) {
  $rutaVideo = htmlspecialchars($capsula['video']);
  echo "<h3>🎥 Video:</h3>";
  echo "<video width='400' controls><source src='$rutaVideo' type='video/mp4'></video>";
}

// Mostrar imagen principal si existe
if (!empty($capsula['imagen']) && file_exists($capsula['imagen'])) {
  $rutaImg = htmlspecialchars($capsula['imagen']);
  echo "<h3>🖼 Imagen adjunta:</h3>";
  echo "<img src='$rutaImg' alt='Imagen de la cápsula' style='max-width:300px;display:block;margin-top:10px;'>";
}

$stmt->close();
$conn->close();
?>
