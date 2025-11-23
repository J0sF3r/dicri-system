// =============================================
// Middleware de Validación
// =============================================

const { validationResult } = require('express-validator');

/**
 * Middleware para validar los resultados de express-validator
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const extractedErrors = errors.array().map((err) => ({
      field: err.path || err.param,
      message: err.msg,
    }));

    return res.status(400).json({
      success: false,
      error: 'Error de validación',
      details: extractedErrors,
    });
  }

  next();
};

module.exports = {
  validate,
};