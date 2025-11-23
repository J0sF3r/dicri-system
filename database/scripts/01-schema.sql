-- =============================================
-- Sistema DICRI - Ministerio Público Guatemala
-- =============================================

USE master;
GO

-- Eliminar la base de datos si existe (solo para desarrollo)
IF EXISTS (SELECT name FROM sys.databases WHERE name = 'DICRI_DB')
BEGIN
    ALTER DATABASE DICRI_DB SET SINGLE_USER WITH ROLLBACK IMMEDIATE;
    DROP DATABASE DICRI_DB;
END
GO

-- Crear la base de datos
CREATE DATABASE DICRI_DB;
GO

USE DICRI_DB;
GO

-- =============================================
-- TABLA: ROLES
-- =============================================
CREATE TABLE Roles (
    id INT IDENTITY(1,1) PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL UNIQUE,
    descripcion VARCHAR(255),
    fecha_creacion DATETIME DEFAULT GETDATE()
);
GO

-- =============================================
-- TABLA: USUARIOS
-- =============================================
CREATE TABLE Usuarios (
    id INT IDENTITY(1,1) PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    apellido VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL, -- Hash bcrypt
    rol_id INT NOT NULL,
    activo BIT DEFAULT 1,
    fecha_creacion DATETIME DEFAULT GETDATE(),
    CONSTRAINT FK_Usuarios_Roles FOREIGN KEY (rol_id) REFERENCES Roles(id)
);
GO

-- Índice para búsquedas por email
CREATE INDEX IX_Usuarios_Email ON Usuarios(email);
GO

-- =============================================
-- TABLA: EXPEDIENTES
-- =============================================
CREATE TABLE Expedientes (
    id INT IDENTITY(1,1) PRIMARY KEY,
    numero_caso VARCHAR(50) NOT NULL UNIQUE,
    fecha_registro DATETIME DEFAULT GETDATE(),
    descripcion NVARCHAR(MAX) NOT NULL,  -- CAMBIADO DE TEXT
    lugar_hechos VARCHAR(255),
    estado VARCHAR(30) NOT NULL DEFAULT 'EN_REGISTRO',
    -- Estados: EN_REGISTRO, PENDIENTE_REVISION, APROBADO, RECHAZADO
    tecnico_id INT NOT NULL,
    fecha_creacion DATETIME DEFAULT GETDATE(),
    fecha_actualizacion DATETIME DEFAULT GETDATE(),
    CONSTRAINT FK_Expedientes_Usuarios FOREIGN KEY (tecnico_id) REFERENCES Usuarios(id),
    CONSTRAINT CK_Expedientes_Estado CHECK (
        estado IN ('EN_REGISTRO', 'PENDIENTE_REVISION', 'APROBADO', 'RECHAZADO')
    )
);
GO

-- Índices para mejorar consultas
CREATE INDEX IX_Expedientes_Estado ON Expedientes(estado);
CREATE INDEX IX_Expedientes_Tecnico ON Expedientes(tecnico_id);
CREATE INDEX IX_Expedientes_Fecha ON Expedientes(fecha_registro);
GO

-- =============================================
-- TABLA: INDICIOS
-- =============================================
CREATE TABLE Indicios (
    id INT IDENTITY(1,1) PRIMARY KEY,
    expediente_id INT NOT NULL,
    numero_indicio VARCHAR(20) NOT NULL,
    descripcion NVARCHAR(MAX) NOT NULL,  -- CAMBIADO DE TEXT
    color VARCHAR(50),
    tamanio VARCHAR(100), -- Ej: "10cm x 5cm x 2cm"
    peso VARCHAR(50), -- Ej: "250g"
    ubicacion VARCHAR(255), -- Ubicación donde se encontró
    tecnico_id INT NOT NULL,
    fecha_registro DATETIME DEFAULT GETDATE(),
    CONSTRAINT FK_Indicios_Expedientes FOREIGN KEY (expediente_id) REFERENCES Expedientes(id) ON DELETE CASCADE,
    CONSTRAINT FK_Indicios_Usuarios FOREIGN KEY (tecnico_id) REFERENCES Usuarios(id),
    CONSTRAINT UQ_Indicios_Numero UNIQUE (expediente_id, numero_indicio)
);
GO

CREATE INDEX IX_Indicios_Expediente ON Indicios(expediente_id);
GO

-- =============================================
-- TABLA: REVISIONES
-- =============================================
CREATE TABLE Revisiones (
    id INT IDENTITY(1,1) PRIMARY KEY,
    expediente_id INT NOT NULL,
    coordinador_id INT NOT NULL,
    accion VARCHAR(20) NOT NULL, -- APROBADO, RECHAZADO
    justificacion NVARCHAR(MAX), -- CAMBIADO DE TEXT
    fecha_revision DATETIME DEFAULT GETDATE(),
    CONSTRAINT FK_Revisiones_Expedientes FOREIGN KEY (expediente_id) REFERENCES Expedientes(id) ON DELETE CASCADE,
    CONSTRAINT FK_Revisiones_Coordinador FOREIGN KEY (coordinador_id) REFERENCES Usuarios(id),
    CONSTRAINT CK_Revisiones_Accion CHECK (accion IN ('APROBADO', 'RECHAZADO'))
);
GO

CREATE INDEX IX_Revisiones_Expediente ON Revisiones(expediente_id);
CREATE INDEX IX_Revisiones_Coordinador ON Revisiones(coordinador_id);
GO

-- =============================================
-- VISTA: Para reportes y estadísticas
-- =============================================
CREATE VIEW vw_Expedientes_Completos AS
SELECT 
    e.id,
    e.numero_caso,
    e.fecha_registro,
    e.descripcion,
    e.lugar_hechos,
    e.estado,
    e.fecha_creacion,
    e.fecha_actualizacion,
    t.nombre + ' ' + t.apellido AS tecnico_nombre,
    t.email AS tecnico_email,
    (SELECT COUNT(*) FROM Indicios WHERE expediente_id = e.id) AS total_indicios,
    (SELECT TOP 1 coordinador_id FROM Revisiones WHERE expediente_id = e.id ORDER BY fecha_revision DESC) AS ultimo_coordinador_id,
    (SELECT TOP 1 accion FROM Revisiones WHERE expediente_id = e.id ORDER BY fecha_revision DESC) AS ultima_accion,
    (SELECT TOP 1 fecha_revision FROM Revisiones WHERE expediente_id = e.id ORDER BY fecha_revision DESC) AS fecha_ultima_revision
FROM Expedientes e
INNER JOIN Usuarios t ON e.tecnico_id = t.id;
GO

PRINT 'Base de datos DICRI_DB creada exitosamente';
GO