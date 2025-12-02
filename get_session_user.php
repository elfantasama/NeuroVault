<?php
header('Content-Type: application/json');
if (isset($_GET['sid']) && $_GET['sid']) { session_id($_GET['sid']); }
session_start();
if (isset($_SESSION['user'])) {
  echo json_encode(["user" => $_SESSION['user']]);
} else {
  echo json_encode(["user" => null]);
}
?>
