<?php
$host = "localhost";
$user = "root";  
$pass = "";      
$db   = "neurovault";

$conn = new mysqli($host, $user, $pass, $db);

if ($conn->connect_error) {
  die(json_encode(["error" => "Error de conexión: " . $conn->connect_error]));
}

$conn->set_charset("utf8mb4");
?>
