// =============================================
// Middleware de Autenticación JWT
// =============================================

const jwt = require('jsonwebtoken');
const { AppError } = require('./errorHandler');

/**
 * Verificar token JWT en las peticiones
 */
const authenticate = (req, res, next) => {
  try {
    // Obtener token del header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('No se proporcionó token de autenticación', 401);
    }

    // Extraer el token
    const token = authHeader.split(' ')[1];

    // Verificar el token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Agregar la información del usuario al request
    req.user = {
      id: decoded.id,
      email: decoded.email,
      rol_id: decoded.rol_id,
      rol_nombre: decoded.rol_nombre,
    };

    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return next(new AppError('Token inválido', 401));
    }
    if (error.name === 'TokenExpiredError') {
      return next(new AppError('Token expirado', 401));
    }
    next(error);
  }
};

/**
 * Verificar que el usuario tenga uno de los roles permitidos
 * @param  {...string} roles - Roles permitidos (ej: 'ADMIN', 'COORDINADOR')
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError('Usuario no autenticado', 401));
    }

    if (!roles.includes(req.user.rol_nombre)) {
      return next(
        new AppError(
          `Acceso denegado. Se requiere uno de estos roles: ${roles.join(', ')}`,
          403
        )
      );
    }

    next();
  };
};

/**
 * Generar token JWT
 * @param {Object} payload - Datos del usuario
 * @returns {string} Token JWT
 */
const generateToken = (payload) => {
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '24h',
  });
};

/**
 * Verificar token sin lanzar error (útil para rutas opcionales)
 */
const optionalAuth = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      req.user = {
        id: decoded.id,
        email: decoded.email,
        rol_id: decoded.rol_id,
        rol_nombre: decoded.rol_nombre,
      };
    }
  } catch (error) {
    // No hacer nada, simplemente continuar sin usuario
  }
  next();
};

module.exports = {
  authenticate,
  authorize,
  generateToken,
  optionalAuth,
};