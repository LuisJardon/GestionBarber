-- Insertar usuarios empleados
INSERT IGNORE INTO usuarios (nombre, apellidos, email, telefono, contrasenahash, rol, activo)
VALUES
  ('Carlos', 'Garcia', 'carlos@gestionbarber.com', '600000001', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMlJbekRSm4oMDRmN4S1w.jKm6', 'empleado', 1),
  ('Sofia',  'Lopez',  'sofia@gestionbarber.com',  '600000002', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMlJbekRSm4oMDRmN4S1w.jKm6', 'empleado', 1);

-- Insertar en tabla empleados usando los IDs recien creados
INSERT IGNORE INTO empleados (idusuario, especialidad, notas)
SELECT idusuario, 'Barberia y corte masculino', 'Master Barber con 10 anos de experiencia'
FROM usuarios WHERE email = 'carlos@gestionbarber.com';

INSERT IGNORE INTO empleados (idusuario, especialidad, notas)
SELECT idusuario, 'Coloracion y tratamientos', 'Especialista en color y mechas'
FROM usuarios WHERE email = 'sofia@gestionbarber.com';

-- Insertar horarios (Lunes=1 a Sabado=6, 9:00-20:00 Carlos y 9:00-15:00 Sofia sabados)
INSERT IGNORE INTO horariosempleado (idempleado, diasemana, horainicio, horafin)
SELECT e.idempleado, d.dia, '09:00:00', '20:00:00'
FROM empleados e
JOIN usuarios u ON e.idusuario = u.idusuario
CROSS JOIN (SELECT 1 AS dia UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5) d
WHERE u.email = 'carlos@gestionbarber.com';

INSERT IGNORE INTO horariosempleado (idempleado, diasemana, horainicio, horafin)
SELECT e.idempleado, 6, '09:00:00', '15:00:00'
FROM empleados e JOIN usuarios u ON e.idusuario = u.idusuario
WHERE u.email = 'carlos@gestionbarber.com';

INSERT IGNORE INTO horariosempleado (idempleado, diasemana, horainicio, horafin)
SELECT e.idempleado, d.dia, '09:00:00', '20:00:00'
FROM empleados e
JOIN usuarios u ON e.idusuario = u.idusuario
CROSS JOIN (SELECT 1 AS dia UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5) d
WHERE u.email = 'sofia@gestionbarber.com';

INSERT IGNORE INTO horariosempleado (idempleado, diasemana, horainicio, horafin)
SELECT e.idempleado, 6, '09:00:00', '15:00:00'
FROM empleados e JOIN usuarios u ON e.idusuario = u.idusuario
WHERE u.email = 'sofia@gestionbarber.com';

-- Verificar resultado
SELECT e.idempleado, u.nombre, u.email, e.especialidad FROM empleados e JOIN usuarios u ON e.idusuario = u.idusuario;
SELECT idempleado, diasemana, horainicio, horafin FROM horariosempleado ORDER BY idempleado, diasemana;
