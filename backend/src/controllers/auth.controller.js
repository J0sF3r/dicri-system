// =============================================
// Controller de Autenticación
// =============================================

const bcrypt = require('bcryptjs');
const { executeStoredProcedure } = require('../config/database');
const { generateToken } = require('../middleware/auth');
const { AppError } = require('../middleware/errorHandler');

/**
 * Login de usuario
 * POST /api/auth/login
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Buscar usuario por email
    const result = await executeStoredProcedure('sp_Login', { email });

    // Verificar si existe el usuario
    if (!result.recordset || result.recordset.length === 0) {
      throw new AppError('Credenciales inválidas', 401);
    }

    const user = result.recordset[0];

    // Verificar si el usuario está activo
    if (!user.activo) {
      throw new AppError('Usuario desactivado. Contacte al administrador', 401);
    }

    // Verificar contraseña
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      throw new AppError('Credenciales inválidas', 401);
    }

    // Generar token JWT
    const token = generateToken({
      id: user.id,
      email: user.email,
      rol_id: user.rol_id,
      rol_nombre: user.rol_nombre,
    });

    // Respuesta exitosa (NO enviar el password)
    res.json({
      success: true,
      message: 'Login exitoso',
      data: {
        token,
        user: {
          id: user.id,
          nombre: user.nombre,
          apellido: user.apellido,
          email: user.email,
          rol: {
            id: user.rol_id,
            nombre: user.rol_nombre,
            descripcion: user.rol_descripcion,
          },
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Obtener perfil del usuario autenticado
 * GET /api/auth/profile
 */
const getProfile = async (req, res, next) => {
  try {
    // req.user viene del middleware authenticate
    const { id } = req.user;

    // Obtener datos actualizados del usuario
    const result = await executeStoredProcedure('sp_ObtenerUsuario', { id });

    if (!result.recordset || result.recordset.length === 0) {
      throw new AppError('Usuario no encontrado', 404);
    }

    const user = result.recordset[0];

    res.json({
      success: true,
      data: {
        id: user.id,
        nombre: user.nombre,
        apellido: user.apellido,
        email: user.email,
        activo: user.activo,
        fecha_creacion: user.fecha_creacion,
        rol: {
          id: user.rol_id,
          nombre: user.rol_nombre,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Cambiar contraseña
 * PUT /api/auth/change-password
 */
const changePassword = async (req, res, next) => {
  try {
    const { id } = req.user;
    const { currentPassword, newPassword } = req.body;

    // Obtener usuario actual
    const result = await executeStoredProcedure('sp_ObtenerUsuario', { id });

    if (!result.recordset || result.recordset.length === 0) {
      throw new AppError('Usuario no encontrado', 404);
    }

    const user = result.recordset[0];

    // Verificar contraseña actual (necesitamos obtener el password)
    const loginResult = await executeStoredProcedure('sp_Login', {
      email: user.email,
    });
    const userWithPassword = loginResult.recordset[0];

    const isPasswordValid = await bcrypt.compare(
      currentPassword,
      userWithPassword.password
    );

    if (!isPasswordValid) {
      throw new AppError('Contraseña actual incorrecta', 401);
    }

    // Hash de la nueva contraseña
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Actualizar contraseña (necesitamos crear un SP para esto)
    await executeStoredProcedure('sp_ActualizarPassword', {
      id,
      password: hashedPassword,
    });

    res.json({
      success: true,
      message: 'Contraseña actualizada correctamente',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Verificar token (útil para el frontend)
 * GET /api/auth/verify
 */
const verifyToken = async (req, res, next) => {
  try {
    // Si llegamos aquí, el token es válido (pasó por el middleware authenticate)
    res.json({
      success: true,
      message: 'Token válido',
      data: {
        user: req.user,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  login,
  getProfile,
  changePassword,
  verifyToken,
};