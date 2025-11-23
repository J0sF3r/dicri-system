// =============================================
// Controller de Usuarios
// =============================================

const bcrypt = require('bcryptjs');
const { executeStoredProcedure } = require('../config/database');
const { AppError } = require('../middleware/errorHandler');

/**
 * Listar usuarios
 * GET /api/usuarios
 */
const listarUsuarios = async (req, res, next) => {
  try {
    const { rol_id } = req.query;

    const result = await executeStoredProcedure('sp_ListarUsuarios', {
      rol_id: rol_id ? parseInt(rol_id) : null,
    });

    res.json({
      success: true,
      data: result.recordset,
      total: result.recordset.length,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Obtener usuario por ID
 * GET /api/usuarios/:id
 */
const obtenerUsuario = async (req, res, next) => {
  try {
    const { id } = req.params;

    const result = await executeStoredProcedure('sp_ObtenerUsuario', {
      id: parseInt(id),
    });

    if (!result.recordset || result.recordset.length === 0) {
      throw new AppError('Usuario no encontrado', 404);
    }

    res.json({
      success: true,
      data: result.recordset[0],
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Crear usuario
 * POST /api/usuarios
 */
const crearUsuario = async (req, res, next) => {
  try {
    const { nombre, apellido, email, password, rol_id } = req.body;

    // Hash de la contraseña
    const hashedPassword = await bcrypt.hash(password, 10);

    const result = await executeStoredProcedure('sp_CrearUsuario', {
      nombre,
      apellido,
      email: email.toLowerCase(),
      password: hashedPassword,
      rol_id: parseInt(rol_id),
    });

    res.status(201).json({
      success: true,
      message: 'Usuario creado exitosamente',
      data: result.recordset[0],
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Actualizar usuario
 * PUT /api/usuarios/:id
 */
const actualizarUsuario = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { nombre, apellido, email, rol_id } = req.body;

    const result = await executeStoredProcedure('sp_ActualizarUsuario', {
      id: parseInt(id),
      nombre,
      apellido,
      email: email.toLowerCase(),
      rol_id: parseInt(rol_id),
    });

    if (!result.recordset || result.recordset.length === 0) {
      throw new AppError('Usuario no encontrado', 404);
    }

    res.json({
      success: true,
      message: 'Usuario actualizado exitosamente',
      data: result.recordset[0],
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Cambiar estado del usuario (activar/desactivar)
 * PATCH /api/usuarios/:id/estado
 */
const cambiarEstadoUsuario = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { activo } = req.body;

    const result = await executeStoredProcedure('sp_CambiarEstadoUsuario', {
      id: parseInt(id),
      activo: activo,
    });

    res.json({
      success: true,
      message: `Usuario ${activo ? 'activado' : 'desactivado'} exitosamente`,
      data: result.recordset[0],
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Listar roles disponibles
 * GET /api/usuarios/roles
 */
const listarRoles = async (req, res, next) => {
  try {
    const result = await executeStoredProcedure('sp_ListarRoles');

    res.json({
      success: true,
      data: result.recordset,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  listarUsuarios,
  obtenerUsuario,
  crearUsuario,
  actualizarUsuario,
  cambiarEstadoUsuario,
  listarRoles,
};