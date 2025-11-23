-- =============================================
-- Sistema DICRI - Stored Procedures
-- =============================================

USE DICRI_DB;
GO

-- =============================================
-- SP: AUTENTICACIÓN
-- =============================================

-- Login de usuario
CREATE PROCEDURE sp_Login
    @email VARCHAR(150)
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT 
        u.id,
        u.nombre,
        u.apellido,
        u.email,
        u.password,
        u.activo,
        r.id as rol_id,
        r.nombre as rol_nombre,
        r.descripcion as rol_descripcion
    FROM Usuarios u
    INNER JOIN Roles r ON u.rol_id = r.id
    WHERE u.email = @email AND u.activo = 1;
END;
GO

-- =============================================
-- SP: GESTIÓN DE USUARIOS
-- =============================================

-- Crear usuario
CREATE PROCEDURE sp_CrearUsuario
    @nombre VARCHAR(100),
    @apellido VARCHAR(100),
    @email VARCHAR(150),
    @password VARCHAR(255),
    @rol_id INT
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        BEGIN TRANSACTION;
        
        -- Verificar si el email ya existe
        IF EXISTS (SELECT 1 FROM Usuarios WHERE email = @email)
        BEGIN
            RAISERROR('El email ya está registrado', 16, 1);
            RETURN;
        END
        
        INSERT INTO Usuarios (nombre, apellido, email, password, rol_id, activo)
        VALUES (@nombre, @apellido, @email, @password, @rol_id, 1);
        
        -- Retornar el usuario creado
        SELECT 
            u.id,
            u.nombre,
            u.apellido,
            u.email,
            u.activo,
            r.nombre as rol_nombre
        FROM Usuarios u
        INNER JOIN Roles r ON u.rol_id = r.id
        WHERE u.id = SCOPE_IDENTITY();
        
        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END;
GO

-- Listar usuarios
CREATE PROCEDURE sp_ListarUsuarios
    @rol_id INT = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT 
        u.id,
        u.nombre,
        u.apellido,
        u.email,
        u.activo,
        u.fecha_creacion,
        r.id as rol_id,
        r.nombre as rol_nombre
    FROM Usuarios u
    INNER JOIN Roles r ON u.rol_id = r.id
    WHERE (@rol_id IS NULL OR u.rol_id = @rol_id)
    ORDER BY u.fecha_creacion DESC;
END;
GO

-- Obtener usuario por ID
CREATE PROCEDURE sp_ObtenerUsuario
    @id INT
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT 
        u.id,
        u.nombre,
        u.apellido,
        u.email,
        u.activo,
        u.fecha_creacion,
        r.id as rol_id,
        r.nombre as rol_nombre
    FROM Usuarios u
    INNER JOIN Roles r ON u.rol_id = r.id
    WHERE u.id = @id;
END;
GO

-- =============================================
-- SP: GESTIÓN DE EXPEDIENTES
-- =============================================

-- Crear expediente
CREATE PROCEDURE sp_CrearExpediente
    @numero_caso VARCHAR(50),
    @descripcion NVARCHAR(MAX),  -- CAMBIADO
    @lugar_hechos VARCHAR(255),
    @tecnico_id INT
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        BEGIN TRANSACTION;
        
        -- Verificar que el número de caso no exista
        IF EXISTS (SELECT 1 FROM Expedientes WHERE numero_caso = @numero_caso)
        BEGIN
            RAISERROR('El número de caso ya existe', 16, 1);
            RETURN;
        END
        
        -- Verificar que el técnico existe y tiene el rol correcto
        IF NOT EXISTS (SELECT 1 FROM Usuarios WHERE id = @tecnico_id AND rol_id = 3 AND activo = 1)
        BEGIN
            RAISERROR('El técnico no existe o no está activo', 16, 1);
            RETURN;
        END
        
        INSERT INTO Expedientes (numero_caso, descripcion, lugar_hechos, tecnico_id, estado)
        VALUES (@numero_caso, @descripcion, @lugar_hechos, @tecnico_id, 'EN_REGISTRO');
        
        -- Retornar el expediente creado
        SELECT 
            e.id,
            e.numero_caso,
            e.fecha_registro,
            e.descripcion,
            e.lugar_hechos,
            e.estado,
            e.tecnico_id,
            u.nombre + ' ' + u.apellido as tecnico_nombre,
            e.fecha_creacion,
            e.fecha_actualizacion
        FROM Expedientes e
        INNER JOIN Usuarios u ON e.tecnico_id = u.id
        WHERE e.id = SCOPE_IDENTITY();
        
        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END;
GO

-- Listar expedientes con filtros
CREATE PROCEDURE sp_ListarExpedientes
    @estado VARCHAR(30) = NULL,
    @tecnico_id INT = NULL,
    @fecha_inicio DATE = NULL,
    @fecha_fin DATE = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT 
        e.id,
        e.numero_caso,
        e.fecha_registro,
        e.descripcion,
        e.lugar_hechos,
        e.estado,
        e.tecnico_id,
        u.nombre + ' ' + u.apellido as tecnico_nombre,
        u.email as tecnico_email,
        (SELECT COUNT(*) FROM Indicios WHERE expediente_id = e.id) as total_indicios,
        e.fecha_creacion,
        e.fecha_actualizacion
    FROM Expedientes e
    INNER JOIN Usuarios u ON e.tecnico_id = u.id
    WHERE 
        (@estado IS NULL OR e.estado = @estado)
        AND (@tecnico_id IS NULL OR e.tecnico_id = @tecnico_id)
        AND (@fecha_inicio IS NULL OR CAST(e.fecha_registro AS DATE) >= @fecha_inicio)
        AND (@fecha_fin IS NULL OR CAST(e.fecha_registro AS DATE) <= @fecha_fin)
    ORDER BY e.fecha_registro DESC;
END;
GO

-- Obtener expediente por ID
CREATE PROCEDURE sp_ObtenerExpediente
    @id INT
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT 
        e.id,
        e.numero_caso,
        e.fecha_registro,
        e.descripcion,
        e.lugar_hechos,
        e.estado,
        e.tecnico_id,
        u.nombre + ' ' + u.apellido as tecnico_nombre,
        u.email as tecnico_email,
        (SELECT COUNT(*) FROM Indicios WHERE expediente_id = e.id) as total_indicios,
        e.fecha_creacion,
        e.fecha_actualizacion
    FROM Expedientes e
    INNER JOIN Usuarios u ON e.tecnico_id = u.id
    WHERE e.id = @id;
END;
GO

-- Actualizar expediente
CREATE PROCEDURE sp_ActualizarExpediente
    @id INT,
    @descripcion NVARCHAR(MAX),  
    @lugar_hechos VARCHAR(255),
    @tecnico_id INT
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        BEGIN TRANSACTION;
        
        -- Verificar que el expediente existe
        IF NOT EXISTS (SELECT 1 FROM Expedientes WHERE id = @id)
        BEGIN
            RAISERROR('El expediente no existe', 16, 1);
            RETURN;
        END
        
        -- Verificar que el expediente puede ser editado
        DECLARE @estado VARCHAR(30);
        SELECT @estado = estado FROM Expedientes WHERE id = @id;
        
        IF @estado NOT IN ('EN_REGISTRO', 'RECHAZADO')
        BEGIN
            RAISERROR('El expediente no puede ser editado en su estado actual', 16, 1);
            RETURN;
        END
        
        UPDATE Expedientes
        SET 
            descripcion = @descripcion,
            lugar_hechos = @lugar_hechos,
            fecha_actualizacion = GETDATE()
        WHERE id = @id AND tecnico_id = @tecnico_id;
        
        IF @@ROWCOUNT = 0
        BEGIN
            RAISERROR('No tiene permisos para editar este expediente', 16, 1);
            RETURN;
        END
        
        -- Retornar el expediente actualizado
        EXEC sp_ObtenerExpediente @id;
        
        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END;
GO

-- Enviar expediente a revisión
CREATE PROCEDURE sp_EnviarExpedienteRevision
    @id INT,
    @tecnico_id INT
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        BEGIN TRANSACTION;
        
        -- Verificar que el expediente existe y pertenece al técnico
        IF NOT EXISTS (SELECT 1 FROM Expedientes WHERE id = @id AND tecnico_id = @tecnico_id)
        BEGIN
            RAISERROR('El expediente no existe o no tiene permisos', 16, 1);
            RETURN;
        END
        
        -- Verificar que el expediente está en estado correcto
        DECLARE @estado VARCHAR(30);
        SELECT @estado = estado FROM Expedientes WHERE id = @id;
        
        IF @estado NOT IN ('EN_REGISTRO', 'RECHAZADO')
        BEGIN
            RAISERROR('El expediente no puede ser enviado a revisión en su estado actual', 16, 1);
            RETURN;
        END
        
        -- Verificar que tiene al menos un indicio
        IF NOT EXISTS (SELECT 1 FROM Indicios WHERE expediente_id = @id)
        BEGIN
            RAISERROR('El expediente debe tener al menos un indicio para ser enviado a revisión', 16, 1);
            RETURN;
        END
        
        UPDATE Expedientes
        SET 
            estado = 'PENDIENTE_REVISION',
            fecha_actualizacion = GETDATE()
        WHERE id = @id;
        
        -- Retornar el expediente actualizado
        EXEC sp_ObtenerExpediente @id;
        
        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END;
GO

-- =============================================
-- SP: GESTIÓN DE INDICIOS
-- =============================================

-- Crear indicio
CREATE PROCEDURE sp_CrearIndicio
    @expediente_id INT,
    @numero_indicio VARCHAR(20),
    @descripcion NVARCHAR(MAX), 
    @color VARCHAR(50),
    @tamanio VARCHAR(100),
    @peso VARCHAR(50),
    @ubicacion VARCHAR(255),
    @tecnico_id INT
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        BEGIN TRANSACTION;
        
        -- Verificar que el expediente existe y está en estado editable
        DECLARE @estado VARCHAR(30);
        DECLARE @tecnico_expediente INT;
        
        SELECT @estado = estado, @tecnico_expediente = tecnico_id 
        FROM Expedientes 
        WHERE id = @expediente_id;
        
        IF @estado IS NULL
        BEGIN
            RAISERROR('El expediente no existe', 16, 1);
            RETURN;
        END
        
        IF @estado NOT IN ('EN_REGISTRO', 'RECHAZADO')
        BEGIN
            RAISERROR('No se pueden agregar indicios a un expediente en este estado', 16, 1);
            RETURN;
        END
        
        -- Verificar que el número de indicio no exista en este expediente
        IF EXISTS (SELECT 1 FROM Indicios WHERE expediente_id = @expediente_id AND numero_indicio = @numero_indicio)
        BEGIN
            RAISERROR('Ya existe un indicio con ese número en este expediente', 16, 1);
            RETURN;
        END
        
        INSERT INTO Indicios (
            expediente_id, numero_indicio, descripcion, color, 
            tamanio, peso, ubicacion, tecnico_id
        )
        VALUES (
            @expediente_id, @numero_indicio, @descripcion, @color,
            @tamanio, @peso, @ubicacion, @tecnico_id
        );
        
        -- Actualizar fecha del expediente
        UPDATE Expedientes 
        SET fecha_actualizacion = GETDATE() 
        WHERE id = @expediente_id;
        
        -- Retornar el indicio creado
        SELECT 
            i.id,
            i.expediente_id,
            i.numero_indicio,
            i.descripcion,
            i.color,
            i.tamanio,
            i.peso,
            i.ubicacion,
            i.tecnico_id,
            u.nombre + ' ' + u.apellido as tecnico_nombre,
            i.fecha_registro
        FROM Indicios i
        INNER JOIN Usuarios u ON i.tecnico_id = u.id
        WHERE i.id = SCOPE_IDENTITY();
        
        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END;
GO

-- Listar indicios de un expediente
CREATE PROCEDURE sp_ListarIndicios
    @expediente_id INT
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT 
        i.id,
        i.expediente_id,
        i.numero_indicio,
        i.descripcion,
        i.color,
        i.tamanio,
        i.peso,
        i.ubicacion,
        i.tecnico_id,
        u.nombre + ' ' + u.apellido as tecnico_nombre,
        i.fecha_registro
    FROM Indicios i
    INNER JOIN Usuarios u ON i.tecnico_id = u.id
    WHERE i.expediente_id = @expediente_id
    ORDER BY i.numero_indicio;
END;
GO

-- Obtener indicio por ID
CREATE PROCEDURE sp_ObtenerIndicio
    @id INT
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT 
        i.id,
        i.expediente_id,
        i.numero_indicio,
        i.descripcion,
        i.color,
        i.tamanio,
        i.peso,
        i.ubicacion,
        i.tecnico_id,
        u.nombre + ' ' + u.apellido as tecnico_nombre,
        i.fecha_registro
    FROM Indicios i
    INNER JOIN Usuarios u ON i.tecnico_id = u.id
    WHERE i.id = @id;
END;
GO

-- Actualizar indicio
CREATE PROCEDURE sp_ActualizarIndicio
    @id INT,
    @descripcion NVARCHAR(MAX),  
    @color VARCHAR(50),
    @tamanio VARCHAR(100),
    @peso VARCHAR(50),
    @ubicacion VARCHAR(255),
    @tecnico_id INT
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        BEGIN TRANSACTION;
        
        -- Verificar que el indicio existe y obtener el expediente
        DECLARE @expediente_id INT;
        DECLARE @estado VARCHAR(30);
        
        SELECT @expediente_id = expediente_id 
        FROM Indicios 
        WHERE id = @id;
        
        IF @expediente_id IS NULL
        BEGIN
            RAISERROR('El indicio no existe', 16, 1);
            RETURN;
        END
        
        -- Verificar estado del expediente
        SELECT @estado = estado FROM Expedientes WHERE id = @expediente_id;
        
        IF @estado NOT IN ('EN_REGISTRO', 'RECHAZADO')
        BEGIN
            RAISERROR('No se pueden editar indicios de un expediente en este estado', 16, 1);
            RETURN;
        END
        
        UPDATE Indicios
        SET 
            descripcion = @descripcion,
            color = @color,
            tamanio = @tamanio,
            peso = @peso,
            ubicacion = @ubicacion
        WHERE id = @id AND tecnico_id = @tecnico_id;
        
        IF @@ROWCOUNT = 0
        BEGIN
            RAISERROR('No tiene permisos para editar este indicio', 16, 1);
            RETURN;
        END
        
        -- Actualizar fecha del expediente
        UPDATE Expedientes 
        SET fecha_actualizacion = GETDATE() 
        WHERE id = @expediente_id;
        
        -- Retornar el indicio actualizado
        EXEC sp_ObtenerIndicio @id;
        
        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END;
GO

-- Eliminar indicio
CREATE PROCEDURE sp_EliminarIndicio
    @id INT,
    @tecnico_id INT
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        BEGIN TRANSACTION;
        
        -- Verificar que el indicio existe y obtener el expediente
        DECLARE @expediente_id INT;
        DECLARE @estado VARCHAR(30);
        
        SELECT @expediente_id = expediente_id 
        FROM Indicios 
        WHERE id = @id;
        
        IF @expediente_id IS NULL
        BEGIN
            RAISERROR('El indicio no existe', 16, 1);
            RETURN;
        END
        
        -- Verificar estado del expediente
        SELECT @estado = estado FROM Expedientes WHERE id = @expediente_id;
        
        IF @estado NOT IN ('EN_REGISTRO', 'RECHAZADO')
        BEGIN
            RAISERROR('No se pueden eliminar indicios de un expediente en este estado', 16, 1);
            RETURN;
        END
        
        DELETE FROM Indicios 
        WHERE id = @id AND tecnico_id = @tecnico_id;
        
        IF @@ROWCOUNT = 0
        BEGIN
            RAISERROR('No tiene permisos para eliminar este indicio', 16, 1);
            RETURN;
        END
        
        -- Actualizar fecha del expediente
        UPDATE Expedientes 
        SET fecha_actualizacion = GETDATE() 
        WHERE id = @expediente_id;
        
        SELECT 'Indicio eliminado correctamente' as mensaje;
        
        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END;
GO

-- =============================================
-- SP: REVISIÓN Y APROBACIÓN
-- =============================================

-- Aprobar expediente
CREATE PROCEDURE sp_AprobarExpediente
    @expediente_id INT,
    @coordinador_id INT
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        BEGIN TRANSACTION;
        
        -- Verificar que el expediente existe
        IF NOT EXISTS (SELECT 1 FROM Expedientes WHERE id = @expediente_id)
        BEGIN
            RAISERROR('El expediente no existe', 16, 1);
            RETURN;
        END
        
        -- Verificar que el coordinador tiene el rol correcto
        IF NOT EXISTS (SELECT 1 FROM Usuarios WHERE id = @coordinador_id AND rol_id = 2 AND activo = 1)
        BEGIN
            RAISERROR('El usuario no es un coordinador activo', 16, 1);
            RETURN;
        END
        
        -- Verificar que el expediente está pendiente de revisión
        DECLARE @estado VARCHAR(30);
        SELECT @estado = estado FROM Expedientes WHERE id = @expediente_id;
        
        IF @estado != 'PENDIENTE_REVISION'
        BEGIN
            RAISERROR('El expediente no está pendiente de revisión', 16, 1);
            RETURN;
        END
        
        -- Actualizar estado del expediente
        UPDATE Expedientes
        SET 
            estado = 'APROBADO',
            fecha_actualizacion = GETDATE()
        WHERE id = @expediente_id;
        
        -- Registrar la revisión
        INSERT INTO Revisiones (expediente_id, coordinador_id, accion, justificacion)
        VALUES (@expediente_id, @coordinador_id, 'APROBADO', NULL);
        
        -- Retornar el expediente actualizado
        EXEC sp_ObtenerExpediente @expediente_id;
        
        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END;
GO

-- Rechazar expediente
CREATE PROCEDURE sp_RechazarExpediente
    @expediente_id INT,
    @coordinador_id INT,
    @justificacion NVARCHAR(MAX)  -- CAMBIADO DE TEXT
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        BEGIN TRANSACTION;
        
        -- Verificar que se proporcionó justificación (CORREGIDO)
        IF @justificacion IS NULL OR LEN(@justificacion) = 0
        BEGIN
            RAISERROR('Debe proporcionar una justificación para el rechazo', 16, 1);
            RETURN;
        END
        
        -- Verificar que el expediente existe
        IF NOT EXISTS (SELECT 1 FROM Expedientes WHERE id = @expediente_id)
        BEGIN
            RAISERROR('El expediente no existe', 16, 1);
            RETURN;
        END
        
        -- Verificar que el coordinador tiene el rol correcto
        IF NOT EXISTS (SELECT 1 FROM Usuarios WHERE id = @coordinador_id AND rol_id = 2 AND activo = 1)
        BEGIN
            RAISERROR('El usuario no es un coordinador activo', 16, 1);
            RETURN;
        END
        
        -- Verificar que el expediente está pendiente de revisión
        DECLARE @estado VARCHAR(30);
        SELECT @estado = estado FROM Expedientes WHERE id = @expediente_id;
        
        IF @estado != 'PENDIENTE_REVISION'
        BEGIN
            RAISERROR('El expediente no está pendiente de revisión', 16, 1);
            RETURN;
        END
        
        -- Actualizar estado del expediente
        UPDATE Expedientes
        SET 
            estado = 'RECHAZADO',
            fecha_actualizacion = GETDATE()
        WHERE id = @expediente_id;
        
        -- Registrar la revisión con justificación
        INSERT INTO Revisiones (expediente_id, coordinador_id, accion, justificacion)
        VALUES (@expediente_id, @coordinador_id, 'RECHAZADO', @justificacion);
        
        -- Retornar el expediente actualizado
        EXEC sp_ObtenerExpediente @expediente_id;
        
        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END;
GO

-- Obtener historial de revisiones
CREATE PROCEDURE sp_ObtenerHistorialRevisiones
    @expediente_id INT
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT 
        r.id,
        r.expediente_id,
        r.coordinador_id,
        u.nombre + ' ' + u.apellido as coordinador_nombre,
        u.email as coordinador_email,
        r.accion,
        r.justificacion,
        r.fecha_revision
    FROM Revisiones r
    INNER JOIN Usuarios u ON r.coordinador_id = u.id
    WHERE r.expediente_id = @expediente_id
    ORDER BY r.fecha_revision DESC;
END;
GO

-- =============================================
-- SP: REPORTES Y ESTADÍSTICAS
-- =============================================

-- Reporte general con filtros
CREATE PROCEDURE sp_ReporteGeneral
    @fecha_inicio DATE = NULL,
    @fecha_fin DATE = NULL,
    @estado VARCHAR(30) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT 
        e.id,
        e.numero_caso,
        e.fecha_registro,
        e.descripcion,
        e.lugar_hechos,
        e.estado,
        u.nombre + ' ' + u.apellido as tecnico_nombre,
        (SELECT COUNT(*) FROM Indicios WHERE expediente_id = e.id) as total_indicios,
        (
            SELECT TOP 1 coord.nombre + ' ' + coord.apellido
            FROM Revisiones r
            INNER JOIN Usuarios coord ON r.coordinador_id = coord.id
            WHERE r.expediente_id = e.id
            ORDER BY r.fecha_revision DESC
        ) as ultimo_coordinador,
        (
            SELECT TOP 1 r.fecha_revision
            FROM Revisiones r
            WHERE r.expediente_id = e.id
            ORDER BY r.fecha_revision DESC
        ) as fecha_ultima_revision,
        e.fecha_creacion,
        e.fecha_actualizacion
    FROM Expedientes e
    INNER JOIN Usuarios u ON e.tecnico_id = u.id
    WHERE 
        (@fecha_inicio IS NULL OR CAST(e.fecha_registro AS DATE) >= @fecha_inicio)
        AND (@fecha_fin IS NULL OR CAST(e.fecha_registro AS DATE) <= @fecha_fin)
        AND (@estado IS NULL OR e.estado = @estado)
    ORDER BY e.fecha_registro DESC;
END;
GO

-- Estadísticas generales
CREATE PROCEDURE sp_ObtenerEstadisticas
    @fecha_inicio DATE = NULL,
    @fecha_fin DATE = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    -- Estadísticas por estado
    SELECT 
        estado,
        COUNT(*) as cantidad,
        CAST(COUNT(*) * 100.0 / (SELECT COUNT(*) FROM Expedientes 
            WHERE (@fecha_inicio IS NULL OR CAST(fecha_registro AS DATE) >= @fecha_inicio)
            AND (@fecha_fin IS NULL OR CAST(fecha_registro AS DATE) <= @fecha_fin)
        ) AS DECIMAL(5,2)) as porcentaje
    FROM Expedientes
    WHERE 
        (@fecha_inicio IS NULL OR CAST(fecha_registro AS DATE) >= @fecha_inicio)
        AND (@fecha_fin IS NULL OR CAST(fecha_registro AS DATE) <= @fecha_fin)
    GROUP BY estado;
    
    -- Total de expedientes
    SELECT 
        COUNT(*) as total_expedientes,
        SUM(CASE WHEN estado = 'APROBADO' THEN 1 ELSE 0 END) as aprobados,
        SUM(CASE WHEN estado = 'RECHAZADO' THEN 1 ELSE 0 END) as rechazados,
        SUM(CASE WHEN estado = 'PENDIENTE_REVISION' THEN 1 ELSE 0 END) as pendientes,
        SUM(CASE WHEN estado = 'EN_REGISTRO' THEN 1 ELSE 0 END) as en_registro,
        (SELECT COUNT(*) FROM Indicios i 
         INNER JOIN Expedientes e ON i.expediente_id = e.id
         WHERE (@fecha_inicio IS NULL OR CAST(e.fecha_registro AS DATE) >= @fecha_inicio)
         AND (@fecha_fin IS NULL OR CAST(e.fecha_registro AS DATE) <= @fecha_fin)
        ) as total_indicios
    FROM Expedientes
    WHERE 
        (@fecha_inicio IS NULL OR CAST(fecha_registro AS DATE) >= @fecha_inicio)
        AND (@fecha_fin IS NULL OR CAST(fecha_registro AS DATE) <= @fecha_fin);
    
    -- Expedientes por técnico
    SELECT 
        u.nombre + ' ' + u.apellido as tecnico,
        COUNT(*) as total_expedientes,
        SUM(CASE WHEN e.estado = 'APROBADO' THEN 1 ELSE 0 END) as aprobados,
        SUM(CASE WHEN e.estado = 'RECHAZADO' THEN 1 ELSE 0 END) as rechazados
    FROM Expedientes e
    INNER JOIN Usuarios u ON e.tecnico_id = u.id
    WHERE 
        (@fecha_inicio IS NULL OR CAST(e.fecha_registro AS DATE) >= @fecha_inicio)
        AND (@fecha_fin IS NULL OR CAST(e.fecha_registro AS DATE) <= @fecha_fin)
    GROUP BY u.nombre, u.apellido
    ORDER BY total_expedientes DESC;
END;
GO

-- =============================================
-- SP: ROLES
-- =============================================

-- Listar roles
CREATE PROCEDURE sp_ListarRoles
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT 
        id,
        nombre,
        descripcion,
        fecha_creacion
    FROM Roles
    ORDER BY id;
END;
GO

-- =============================================
-- SP: Actualizar Password
-- =============================================
CREATE PROCEDURE sp_ActualizarPassword
    @id INT,
    @password VARCHAR(255)
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        BEGIN TRANSACTION;
        
        -- Verificar que el usuario existe
        IF NOT EXISTS (SELECT 1 FROM Usuarios WHERE id = @id)
        BEGIN
            RAISERROR('El usuario no existe', 16, 1);
            RETURN;
        END
        
        -- Actualizar password
        UPDATE Usuarios
        SET password = @password
        WHERE id = @id;
        
        SELECT 'Contraseña actualizada correctamente' as mensaje;
        
        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END;
GO

PRINT 'SP sp_ActualizarPassword creado exitosamente';
GO

PRINT 'Stored Procedures creados exitosamente';
GO