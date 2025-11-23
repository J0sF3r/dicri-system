// =============================================
// Rutas de Expedientes (ORDEN CORREGIDO)
// =============================================

const express = require('express');
const { body, param, query } = require('express-validator');
const { validate } = require('../middleware/validator');
const { authenticate, authorize } = require('../middleware/auth');
const {
  crearExpediente,
  listarExpedientes,
  obtenerExpediente,
  actualizarExpediente,
  enviarExpedienteRevision,
  obtenerExpedientesPendientes,
  obtenerMisExpedientes,
} = require('../controllers/expedientes.controller');

const router = express.Router();

// =============================================
// IMPORTANTE: Rutas específicas PRIMERO
// =============================================

/**
 * @route   GET /api/expedientes/pendientes
 * @desc    Obtener expedientes pendientes de revisión
 * @access  Private (COORDINADOR, ADMIN)
 */
router.get(
  '/pendientes',
  authenticate,
  authorize('COORDINADOR', 'ADMIN'),
  obtenerExpedientesPendientes
);

/**
 * @route   GET /api/expedientes/mis-expedientes
 * @desc    Obtener expedientes del técnico autenticado
 * @access  Private (TECNICO)
 */
router.get(
  '/mis-expedientes',
  [
    authenticate,
    authorize('TECNICO'),
    query('estado')
      .optional()
      .isIn(['EN_REGISTRO', 'PENDIENTE_REVISION', 'APROBADO', 'RECHAZADO'])
      .withMessage('Estado inválido'),
    validate,
  ],
  obtenerMisExpedientes
);

/**
 * @route   POST /api/expedientes
 * @desc    Crear nuevo expediente
 * @access  Private (TECNICO)
 */
router.post(
  '/',
  [
    authenticate,
    authorize('TECNICO'),
    body('numero_caso')
      .trim()
      .notEmpty()
      .withMessage('El número de caso es requerido')
      .isLength({ min: 3, max: 50 })
      .withMessage('El número de caso debe tener entre 3 y 50 caracteres')
      .matches(/^[A-Z0-9\-]+$/)
      .withMessage(
        'El número de caso solo puede contener letras mayúsculas, números y guiones'
      ),
    body('descripcion')
      .trim()
      .notEmpty()
      .withMessage('La descripción es requerida')
      .isLength({ min: 10 })
      .withMessage('La descripción debe tener al menos 10 caracteres'),
    body('lugar_hechos')
      .trim()
      .notEmpty()
      .withMessage('El lugar de los hechos es requerido')
      .isLength({ min: 5, max: 255 })
      .withMessage('El lugar debe tener entre 5 y 255 caracteres'),
    validate,
  ],
  crearExpediente
);

/**
 * @route   GET /api/expedientes
 * @desc    Listar expedientes con filtros
 * @access  Private (Todos los roles)
 */
router.get(
  '/',
  [
    authenticate,
    query('estado')
      .optional()
      .isIn(['EN_REGISTRO', 'PENDIENTE_REVISION', 'APROBADO', 'RECHAZADO'])
      .withMessage('Estado inválido'),
    query('tecnico_id')
      .optional()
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
  listarExpedientes
);

// =============================================
// Rutas con parámetros (:id) VAN AL FINAL
// =============================================

/**
 * @route   POST /api/expedientes/:id/enviar-revision
 * @desc    Enviar expediente a revisión
 * @access  Private (TECNICO - solo sus expedientes)
 */
router.post(
  '/:id/enviar-revision',
  [
    authenticate,
    authorize('TECNICO'),
    param('id').isInt({ min: 1 }).withMessage('ID de expediente inválido'),
    validate,
  ],
  enviarExpedienteRevision
);

/**
 * @route   PUT /api/expedientes/:id
 * @desc    Actualizar expediente
 * @access  Private (TECNICO - solo sus expedientes)
 */
router.put(
  '/:id',
  [
    authenticate,
    authorize('TECNICO'),
    param('id').isInt({ min: 1 }).withMessage('ID de expediente inválido'),
    body('descripcion')
      .trim()
      .notEmpty()
      .withMessage('La descripción es requerida')
      .isLength({ min: 10 })
      .withMessage('La descripción debe tener al menos 10 caracteres'),
    body('lugar_hechos')
      .trim()
      .notEmpty()
      .withMessage('El lugar de los hechos es requerido')
      .isLength({ min: 5, max: 255 })
      .withMessage('El lugar debe tener entre 5 y 255 caracteres'),
    validate,
  ],
  actualizarExpediente
);

/**
 * @route   GET /api/expedientes/:id
 * @desc    Obtener expediente por ID
 * @access  Private (Todos los roles)
 */
router.get(
  '/:id',
  [
    authenticate,
    param('id').isInt({ min: 1 }).withMessage('ID de expediente inválido'),
    validate,
  ],
  obtenerExpediente
);

module.exports = router;