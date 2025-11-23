// =============================================
// Rutas de Reportes
// =============================================

const express = require('express');
const { param, query } = require('express-validator');
const { validate } = require('../middleware/validator');
const { authenticate, authorize } = require('../middleware/auth');
const {
  reporteGeneral,
  obtenerEstadisticas,
  reportePorEstado,
  reportePorTecnico,
  dashboard,
} = require('../controllers/reportes.controller');

const router = express.Router();

/**
 * @route   GET /api/reportes/dashboard
 * @desc    Resumen ejecutivo para dashboard
 * @access  Private (COORDINADOR, ADMIN)
 */
router.get(
  '/dashboard',
  authenticate,
  authorize('COORDINADOR', 'ADMIN'),
  dashboard
);

/**
 * @route   GET /api/reportes/general
 * @desc    Reporte general con filtros
 * @access  Private (COORDINADOR, ADMIN)
 */
router.get(
  '/general',
  [
    authenticate,
    authorize('COORDINADOR', 'ADMIN'),
    query('fecha_inicio')
      .optional()
      .isISO8601()
      .withMessage('Fecha de inicio inválida (formato: YYYY-MM-DD)'),
    query('fecha_fin')
      .optional()
      .isISO8601()
      .withMessage('Fecha de fin inválida (formato: YYYY-MM-DD)'),
    query('estado')
      .optional()
      .isIn(['EN_REGISTRO', 'PENDIENTE_REVISION', 'APROBADO', 'RECHAZADO'])
      .withMessage('Estado inválido'),
    validate,
  ],
  reporteGeneral
);

/**
 * @route   GET /api/reportes/estadisticas
 * @desc    Estadísticas generales
 * @access  Private (COORDINADOR, ADMIN)
 */
router.get(
  '/estadisticas',
  [
    authenticate,
    authorize('COORDINADOR', 'ADMIN'),
    query('fecha_inicio')
      .optional()
      .isISO8601()
      .withMessage('Fecha de inicio inválida (formato: YYYY-MM-DD)'),
    query('fecha_fin')
      .optional()
      .isISO8601()
      .withMessage('Fecha de fin inválida (formato: YYYY-MM-DD)'),
    validate,
  ],
  obtenerEstadisticas
);

/**
 * @route   GET /api/reportes/por-estado/:estado
 * @desc    Reporte filtrado por estado
 * @access  Private (COORDINADOR, ADMIN)
 */
router.get(
  '/por-estado/:estado',
  [
    authenticate,
    authorize('COORDINADOR', 'ADMIN'),
    param('estado')
      .isIn(['EN_REGISTRO', 'PENDIENTE_REVISION', 'APROBADO', 'RECHAZADO'])
      .withMessage('Estado inválido'),
    validate,
  ],
  reportePorEstado
);

/**
 * @route   GET /api/reportes/tecnico/:tecnico_id
 * @desc    Reporte de productividad por técnico
 * @access  Private (COORDINADOR, ADMIN)
 */
router.get(
  '/tecnico/:tecnico_id',
  [
    authenticate,
    authorize('COORDINADOR', 'ADMIN'),
    param('tecnico_id')
      .isInt({ min: 1 })
      .withMessage('ID de técnico inválido'),
    query('fecha_inicio')
      .optional()
      .isISO8601()
      .withMessage('Fecha de inicio inválida (formato: YYYY-MM-DD)'),
    query('fecha_fin')
      .optional()
      .isISO8601()
      .withMessage('Fecha de fin inválida (formato: YYYY-MM-DD)'),
    validate,
  ],
  reportePorTecnico
);

module.exports = router;