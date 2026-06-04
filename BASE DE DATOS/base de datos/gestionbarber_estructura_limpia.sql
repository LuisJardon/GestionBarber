-- ============================================================
-- GestionBarber TFG — Dump limpio para entrega
-- Estructura completa + usuario Admin + 6 servicios activos
-- Generado para entrega académica
-- ============================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ------------------------------------------------------------
-- Tabla: usuarios
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `usuarios`;
CREATE TABLE `usuarios` (
  `idusuario`      int          NOT NULL AUTO_INCREMENT,
  `nombre`         varchar(100) NOT NULL,
  `apellidos`      varchar(100) DEFAULT NULL,
  `email`          varchar(255) NOT NULL,
  `telefono`       varchar(20)  DEFAULT NULL,
  `contrasenahash` varchar(255) NOT NULL,
  `rol`            enum('cliente','empleado','admin') NOT NULL,
  `fechaalta`      datetime     DEFAULT NULL,
  `activo`         tinyint(1)   DEFAULT NULL,
  PRIMARY KEY (`idusuario`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ------------------------------------------------------------
-- Tabla: empleados
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `empleados`;
CREATE TABLE `empleados` (
  `idempleado`   int          NOT NULL AUTO_INCREMENT,
  `idusuario`    int          NOT NULL,
  `especialidad` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `notas`        text         COLLATE utf8mb4_unicode_ci,
  PRIMARY KEY (`idempleado`),
  UNIQUE KEY `idusuario` (`idusuario`),
  CONSTRAINT `empleados_ibfk_1` FOREIGN KEY (`idusuario`) REFERENCES `usuarios` (`idusuario`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- Tabla: horariosempleado
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `horariosempleado`;
CREATE TABLE `horariosempleado` (
  `idhorario`   int      NOT NULL AUTO_INCREMENT,
  `idempleado`  int      NOT NULL,
  `diasemana`   smallint NOT NULL,
  `horainicio`  time     NOT NULL,
  `horafin`     time     NOT NULL,
  PRIMARY KEY (`idhorario`),
  KEY `idempleado` (`idempleado`),
  CONSTRAINT `horariosempleado_ibfk_1` FOREIGN KEY (`idempleado`) REFERENCES `empleados` (`idempleado`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- Tabla: servicios
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `servicios`;
CREATE TABLE `servicios` (
  `idservicio`        int           NOT NULL AUTO_INCREMENT,
  `nombre`            varchar(100)  NOT NULL,
  `descripcion`       text,
  `duracionminutos`   int           NOT NULL,
  `precio`            decimal(8,2)  NOT NULL,
  `activo`            tinyint(1)    DEFAULT NULL,
  PRIMARY KEY (`idservicio`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- Tabla: reservas
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `reservas`;
CREATE TABLE `reservas` (
  `idreserva`     int      NOT NULL AUTO_INCREMENT,
  `idcliente`     int      NOT NULL,
  `idempleado`    int      NOT NULL,
  `fecha`         date     NOT NULL,
  `horainicio`    time     NOT NULL,
  `horafin`       time     NOT NULL,
  `estado`        enum('pendiente','confirmada','cancelada','realizada','nopresentado') NOT NULL,
  `fechacreacion` datetime DEFAULT NULL,
  PRIMARY KEY (`idreserva`),
  KEY `idcliente`  (`idcliente`),
  KEY `idempleado` (`idempleado`),
  CONSTRAINT `reservas_ibfk_1` FOREIGN KEY (`idcliente`)  REFERENCES `usuarios`  (`idusuario`),
  CONSTRAINT `reservas_ibfk_2` FOREIGN KEY (`idempleado`) REFERENCES `empleados` (`idempleado`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- Tabla: reservaservicio  (relación N:M reservas ↔ servicios)
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `reservaservicio`;
CREATE TABLE `reservaservicio` (
  `idreserva`  int NOT NULL,
  `idservicio` int NOT NULL,
  PRIMARY KEY (`idreserva`, `idservicio`),
  KEY `idservicio` (`idservicio`),
  CONSTRAINT `reservaservicio_ibfk_1` FOREIGN KEY (`idreserva`)  REFERENCES `reservas`  (`idreserva`) ON DELETE CASCADE,
  CONSTRAINT `reservaservicio_ibfk_2` FOREIGN KEY (`idservicio`) REFERENCES `servicios` (`idservicio`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ============================================================
-- DATOS: solo usuario Admin + 6 servicios activos
-- Tablas de reservas, empleados y horarios quedan vacías
-- (estructura creada arriba, listas para usar)
-- ============================================================

SET FOREIGN_KEY_CHECKS = 0;

-- Usuario administrador
INSERT INTO `usuarios` (`idusuario`, `nombre`, `apellidos`, `email`, `telefono`, `contrasenahash`, `rol`, `fechaalta`, `activo`) VALUES
(1, 'Admin', NULL, 'admin@gestionbarber.com', NULL,
 '$2b$12$5lIEBjfw7P5k/q97mnRzcutcuItHVEXmS3UVYVIT0xim4LglZz2B.',
 'admin', '2026-04-21 15:45:51', 1);

-- 6 servicios activos
INSERT INTO `servicios` (`idservicio`, `nombre`, `descripcion`, `duracionminutos`, `precio`, `activo`) VALUES
(1, 'Corte caballero',      'Corte personalizado para caballero',          30,  15.00, 1),
(2, 'Corte señora',         'Corte y estilo para señora',                  45,  28.00, 1),
(3, 'Barba y perfilado',    'Arreglo y perfilado de barba con navaja',     25,  12.00, 1),
(4, 'Tinte completo',       'Coloración completa del cabello',             90,  55.00, 1),
(5, 'Mechas / Balayage',    'Técnica de mechas o balayage',               120,  70.00, 1),
(6, 'Tratamiento hidratación', 'Tratamiento nutritivo profundo',           40,  35.00, 1);

-- Tablas vacías (estructura disponible para usar)
-- empleados      → vacía
-- horariosempleado → vacía
-- reservas       → vacía
-- reservaservicio → vacía

SET FOREIGN_KEY_CHECKS = 1;
