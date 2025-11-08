-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Servidor: 127.0.0.1
-- Tiempo de generación: 06-11-2025 a las 18:50:15
-- Versión del servidor: 10.4.32-MariaDB
-- Versión de PHP: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `neurovault`
--

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `archivos`
--

CREATE TABLE `archivos` (
  `id` int(11) NOT NULL,
  `capsula_id` int(11) NOT NULL,
  `nombre_original` varchar(255) DEFAULT NULL,
  `ruta` varchar(255) DEFAULT NULL,
  `tipo` varchar(50) DEFAULT NULL,
  `fecha_subida` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `archivos`
--

INSERT INTO `archivos` (`id`, `capsula_id`, `nombre_original`, `ruta`, `tipo`, `fecha_subida`) VALUES
(1, 1, 'fondo.jpg', 'C:\\xampp\\htdocs\\neuro/uploads/1/69027e03892b9_fondo.jpg', 'image/jpeg', '2025-10-29 20:50:11'),
(2, 2, 'modelo E-R(ABP).png', 'C:\\xampp\\htdocs\\neuro/uploads/2/6902b9e0d67ef_modelo E-R(ABP).png', 'image/png', '2025-10-30 01:05:36'),
(3, 3, 'b.mp4', 'C:\\xampp\\htdocs\\neuro/uploads/1/690cd5dad35ea_b.mp4', 'video/mp4', '2025-11-06 17:07:38');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `capsulas`
--

CREATE TABLE `capsulas` (
  `id` int(11) NOT NULL,
  `usuario_id` int(11) NOT NULL,
  `titulo` varchar(200) NOT NULL,
  `contenido` text DEFAULT NULL,
  `fecha_apertura` datetime DEFAULT NULL,
  `fecha_creacion` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `capsulas`
--

INSERT INTO `capsulas` (`id`, `usuario_id`, `titulo`, `contenido`, `fecha_apertura`, `fecha_creacion`) VALUES
(1, 1, 'probando ABP (prototipo)', 'probando la funcionalidad del proyecto', '2025-10-29 15:00:00', '2025-10-29 20:50:11'),
(2, 2, 'avance de ABP', 'entrega de avance de abp', '2025-10-29 19:07:00', '2025-10-30 01:05:36'),
(3, 1, 'greiugbrygbtr', 'trhriohtrhnty', '2025-11-06 11:10:00', '2025-11-06 17:07:38');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `usuarios`
--

CREATE TABLE `usuarios` (
  `id` int(11) NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `email` varchar(120) NOT NULL,
  `password` varchar(255) NOT NULL,
  `fecha_registro` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `usuarios`
--

INSERT INTO `usuarios` (`id`, `nombre`, `email`, `password`, `fecha_registro`) VALUES
(1, 'Nicolás Guadalupe Banda Viera', 'bandanicolasguadalupe@gmail.com', '$2y$10$dDQgxcmAfBjyrna7U9YDJegIEe8oktxnhAc0EynLKjS1RWcxzRSyW', '2025-10-25 02:48:18'),
(2, 'avanceABP', 'avance@gmail.com', '$2y$10$IIT.wqXUHduk/KNN00x/meKt55jIHmt2qT4PyTUiNr5o/lWAYQfum', '2025-10-30 01:03:45');

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `archivos`
--
ALTER TABLE `archivos`
  ADD PRIMARY KEY (`id`),
  ADD KEY `capsula_id` (`capsula_id`);

--
-- Indices de la tabla `capsulas`
--
ALTER TABLE `capsulas`
  ADD PRIMARY KEY (`id`),
  ADD KEY `usuario_id` (`usuario_id`);

--
-- Indices de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `archivos`
--
ALTER TABLE `archivos`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT de la tabla `capsulas`
--
ALTER TABLE `capsulas`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- Restricciones para tablas volcadas
--

--
-- Filtros para la tabla `archivos`
--
ALTER TABLE `archivos`
  ADD CONSTRAINT `archivos_ibfk_1` FOREIGN KEY (`capsula_id`) REFERENCES `capsulas` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `capsulas`
--
ALTER TABLE `capsulas`
  ADD CONSTRAINT `capsulas_ibfk_1` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
