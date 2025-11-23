// =============================================
// Rutas de Revisiones
// =============================================

const express = require('express');
const { body, param } = require('express-validator');
const { validate } = require('../middleware/validator');
const { authenticate, authorize } = require('../middleware/auth');
const {
  aprobarExpediente,
  rechazarExpediente,
  obtenerHistorialRevisiones,
} = require('../controllers/revisiones.controller');

const router = express.Router();

/**
 * @route   POST /api/revisiones/:expediente_id/aprobar
 * @desc    Aprobar expediente
 * @access  Private (COORDINADOR, ADMIN)
 */
router.post(
  '/:expediente_id/aprobar',
  [
    authenticate,
    authorize('COORDINADOR', 'ADMIN'),
    param('expediente_id')
      .isInt({ min: 1 })
      .withMessage('ID de expediente inválido'),
    validate,
  ],
  aprobarExpediente
);

/**
 * @route   POST /api/revisiones/:expediente_id/rechazar
 * @desc    Rechazar expediente con justificación
 * @access  Private (COORDINADOR, ADMIN)
 */
router.post(
  '/:expediente_id/rechazar',
  [
    authenticate,
    authorize('COORDINADOR', 'ADMIN'),
    param('expediente_id')
      .isInt({ min: 1 })
      .withMessage('ID de expediente inválido'),
    body('justificacion')
      .trim()
      .notEmpty()
      .withMessage('La justificación es requerida para rechazar un expediente')
      .isLength({ min: 20 })
      .withMessage(
        'La justificación debe tener al menos 20 caracteres y ser detallada'
      ),
    validate,
  ],
  rechazarExpediente
);

/**
 * @route   GET /api/revisiones/:expediente_id/historial
 * @desc    Obtener historial de revisiones de un expediente
 * @access  Private (Todos los roles)
 */
router.get(
  '/:expediente_id/historial',
  [
    authenticate,
    param('expediente_id')
      .isInt({ min: 1 })
      .withMessage('ID de expediente inválido'),
    validate,
  ],
  obtenerHistorialRevisiones
);

module.exports = router;