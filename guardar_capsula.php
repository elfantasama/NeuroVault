<?php
header('Content-Type: application/json');
session_start();
include 'conexion.php';

// Verifica sesión
if (!isset($_SESSION['user']['id'])) {
    echo json_encode(["success" => false, "error" => "Usuario no autenticado"]);
    exit;
}

$usuario_id = $_SESSION['user']['id'];
$titulo = $_POST['titulo'] ?? '';
$contenido = $_POST['contenido'] ?? '';
$fecha_apertura = $_POST['fecha_apertura'] ?? '';

// Normaliza formato desde input datetime-local (YYYY-MM-DDTHH:MM) a MySQL DATETIME (YYYY-MM-DD HH:MM:SS)
if ($fecha_apertura) {
    $fecha_apertura = str_replace('T', ' ', $fecha_apertura);
    if (preg_match('/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/', $fecha_apertura)) {
        $fecha_apertura .= ':00';
    }
}

if (!$titulo || !$contenido || !$fecha_apertura) {
    echo json_encode(["success" => false, "error" => "Faltan datos"]);
    exit;
}

// Insertar la cápsula
$stmt = $conn->prepare("INSERT INTO capsulas (usuario_id, titulo, contenido, fecha_apertura) VALUES (?, ?, ?, ?)");
$stmt->bind_param("isss", $usuario_id, $titulo, $contenido, $fecha_apertura);

if (!$stmt->execute()) {
    echo json_encode(["success" => false, "error" => "Error al guardar cápsula"]);
    exit;
}

$capsula_id = $stmt->insert_id;
$stmt->close();

// Crear carpeta de usuario si no existe
$upload_dir = __DIR__ . "/uploads/$usuario_id";
if (!file_exists($upload_dir)) {
    mkdir($upload_dir, 0777, true);
}

// Guardar archivos (soporta uno o varios)
if (!empty($_FILES['archivos'])) {
    $tmpList = $_FILES['archivos']['tmp_name'];
    $nameList = $_FILES['archivos']['name'];
    $typeList = $_FILES['archivos']['type'];
    if (is_array($tmpList)) {
        foreach ($tmpList as $i => $tmp) {
            if (!$tmp) continue;
            $nombre = basename($nameList[$i]);
            $tipo = $typeList[$i];
            $ruta_final = "$upload_dir/" . uniqid() . "_" . $nombre;
            if (move_uploaded_file($tmp, $ruta_final)) {
                $stmt2 = $conn->prepare("INSERT INTO archivos (capsula_id, nombre_original, ruta, tipo) VALUES (?, ?, ?, ?)");
                $stmt2->bind_param("isss", $capsula_id, $nombre, $ruta_final, $tipo);
                $stmt2->execute();
                $stmt2->close();
            }
        }
    } else {
        if ($tmpList) {
            $nombre = basename($nameList);
            $tipo = $typeList;
            $ruta_final = "$upload_dir/" . uniqid() . "_" . $nombre;
            if (move_uploaded_file($tmpList, $ruta_final)) {
                $stmt2 = $conn->prepare("INSERT INTO archivos (capsula_id, nombre_original, ruta, tipo) VALUES (?, ?, ?, ?)");
                $stmt2->bind_param("isss", $capsula_id, $nombre, $ruta_final, $tipo);
                $stmt2->execute();
                $stmt2->close();
            }
        }
    }
}

$conn->close();
echo json_encode(["success" => true, "msg" => "Cápsula guardada correctamente"]);
?>
