-- =============================================
-- Datos de Prueba - Sistema DICRI
-- =============================================

USE DICRI_DB;
GO

-- =============================================
-- INSERTAR ROLES
-- =============================================
INSERT INTO Roles (nombre, descripcion) VALUES
('ADMIN', 'Administrador del sistema con acceso completo'),
('COORDINADOR', 'Coordinador que aprueba o rechaza expedientes'),
('TECNICO', 'Técnico que registra expedientes e indicios');
GO

-- =============================================
-- INSERTAR USUARIOS DE PRUEBA
-- Password: "Password123!" (hasheado con bcrypt)
-- =============================================
INSERT INTO Usuarios (nombre, apellido, email, password, rol_id, activo) VALUES
-- Admin
('Jose', 'Administrador', 'admin@dicri.gob.gt', '$2a$10$/20aBWdaaFsZjyvchMLJuOssllBg7ymIOxCugb4vXL8pahjyhzMhW', 1, 1),
-- Coordinadores
('Fernando', 'Coordinador', 'fernando.coord@dicri.gob.gt', '$2a$10$7utqDv0jqIbK7GIbx/b9ZOQDa0VX1B8H8pmpn2AvZwqPvphpsnkDe', 2, 1),
('Edwin', 'Supervisor', 'jorge.coord@dicri.gob.gt', '$2a$10$.8QceUii5VO8Som0arpQY.1cf0G/v9AweV1flVRlc2r0CGMCRy.LS', 2, 1),
-- Técnicos
('Vania', 'Esquivel', 'vania.esqui@dicri.gob.gt', '$2a$10$0RIcq/QlgLun1lqno1oQ../tQ2ckdV74gQUJVX8VURti0C117Ir1u', 3, 1),
('Pedro', 'Martínez', 'pedro.martinez@dicri.gob.gt', '$2a$10$3KWKdp471nzdBatyQuGX/OQRjqtcmBQI0KPyN79J57ZUE9iBQnVTm', 3, 1),
('Emily', 'Diaz', 'emy.diaz@dicri.gob.gt', '$2a$10$izRlfkzfzra8fMiW.tKs.eaSKukhYH0/3Hi7DRUhr.aHlITKQfRgu', 3, 1);
GO

-- =============================================
-- EXPEDIENTES DE EJEMPLO
-- =============================================
INSERT INTO Expedientes (numero_caso, fecha_registro, descripcion, lugar_hechos, estado, tecnico_id) VALUES
('EXP-2024-001', '2024-11-01', 'Robo a mano armada en sucursal bancaria', 'Zona 10, Ciudad de Guatemala', 'APROBADO', 4),
('EXP-2024-002', '2024-11-05', 'Homicidio en vía pública', 'Zona 18, Ciudad de Guatemala', 'PENDIENTE_REVISION', 5),
('EXP-2024-003', '2024-11-10', 'Accidente de tránsito con víctima mortal', 'Carretera al Atlántico Km 45', 'EN_REGISTRO', 6),
('EXP-2024-004', '2024-11-15', 'Narcotráfico - decomiso de sustancias', 'Frontera con México', 'RECHAZADO', 4);
GO

-- =============================================
-- INDICIOS DE EJEMPLO
-- =============================================
-- Indicios para EXP-2024-001
INSERT INTO Indicios (expediente_id, numero_indicio, descripcion, color, tamanio, peso, ubicacion, tecnico_id) VALUES
(1, 'IND-001', 'Casquillo de bala calibre 9mm', 'Dorado', '15mm', '5g', 'Interior del banco, junto a caja 3', 4),
(1, 'IND-002', 'Arma de fuego tipo pistola', 'Negro', '20cm', '800g', 'Abandonada en callejón adyacente', 4),
(1, 'IND-003', 'Pasamontañas negro', 'Negro', 'Talla única', '50g', 'En vehículo abandonado', 4);

-- Indicios para EXP-2024-002
INSERT INTO Indicios (expediente_id, numero_indicio, descripcion, color, tamanio, peso, ubicacion, tecnico_id) VALUES
(2, 'IND-001', 'Arma blanca tipo cuchillo', 'Metálico', '25cm', '200g', 'Escena del crimen, junto a la víctima', 5),
(2, 'IND-002', 'Muestra de sangre', 'Rojo oscuro', 'N/A', 'N/A', 'Manchas en acera', 5);

-- Indicios para EXP-2024-003
INSERT INTO Indicios (expediente_id, numero_indicio, descripcion, color, tamanio, peso, ubicacion, tecnico_id) VALUES
(3, 'IND-001', 'Fragmento de vidrio del parabrisas', 'Transparente', '10cm x 15cm', '150g', 'Esparcido en carretera', 6);
GO

-- =============================================
-- REVISIONES DE EJEMPLO
-- =============================================
INSERT INTO Revisiones (expediente_id, coordinador_id, accion, justificacion, fecha_revision) VALUES
(1, 2, 'APROBADO', NULL, '2024-11-02 14:30:00'),
(4, 2, 'RECHAZADO', 'Faltan fotografías de la escena. La descripción del lugar es muy general. Se requiere agregar peso exacto de las sustancias decomisadas.', '2024-11-16 09:15:00');
GO

PRINT 'Datos de prueba insertados correctamente';
GO