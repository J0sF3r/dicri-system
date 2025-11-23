// =============================================
// Middleware de Manejo de Errores
// =============================================

/**
 * Middleware para manejar errores de forma centralizada
 */
const errorHandler = (err, req, res, next) => {
  // Log del error (en producción usar un logger como Winston)
  console.error('❌ Error:', {
    message: err.message,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
    url: req.originalUrl,
    method: req.method,
  });

  // Error de SQL Server
  if (err.number) {
    // Error de constraint, clave duplicada, etc.
    if (err.number === 2627 || err.number === 2601) {
      return res.status(400).json({
        success: false,
        error: 'Ya existe un registro con esos datos',
        details: err.message,
      });
    }

    // RAISERROR desde Stored Procedure
    if (err.number === 50000) {
      return res.status(400).json({
        success: false,
        error: err.message,
      });
    }

    // Otros errores de SQL
    return res.status(500).json({
      success: false,
      error: 'Error en la base de datos',
      details: process.env.NODE_ENV === 'development' ? err.message : undefined,
    });
  }

  // Error de validación de express-validator
  if (err.type === 'validation') {
    return res.status(400).json({
      success: false,
      error: 'Error de validación',
      details: err.errors,
    });
  }

  // Error de autenticación JWT
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      success: false,
      error: 'Token inválido',
    });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      success: false,
      error: 'Token expirado',
    });
  }

  // Error personalizado con statusCode
  if (err.statusCode) {
    return res.status(err.statusCode).json({
      success: false,
      error: err.message,
    });
  }

  // Error genérico
  res.status(500).json({
    success: false,
    error: 'Error interno del servidor',
    details: process.env.NODE_ENV === 'development' ? err.message : undefined,
  });
};

/**
 * Middleware para rutas no encontradas
 */
const notFound = (req, res, next) => {
  const error = new Error(`Ruta no encontrada - ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

/**
 * Clase de error personalizado
 */
class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
    this.name = 'AppError';
  }
}

module.exports = {
  errorHandler,
  notFound,
  AppError,
};