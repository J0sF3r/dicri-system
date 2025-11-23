// =============================================
// Rutas de Indicios
// =============================================

const express = require('express');
const { body, param } = require('express-validator');
const { validate } = require('../middleware/validator');
const { authenticate, authorize } = require('../middleware/auth');
const {
  crearIndicio,
  listarIndicios,
  obtenerIndicio,
  actualizarIndicio,
  eliminarIndicio,
} = require('../controllers/indicios.controller');

const router = express.Router();

/**
 * @route   POST /api/expedientes/:expediente_id/indicios
 * @desc    Crear indicio en un expediente
 * @access  Private (TECNICO)
 */
router.post(
  '/expedientes/:expediente_id/indicios',
  [
    authenticate,
    authorize('TECNICO'),
    param('expediente_id')
      .isInt({ min: 1 })
      .withMessage('ID de expediente inválido'),
    body('numero_indicio')
      .trim()
      .notEmpty()
      .withMessage('El número de indicio es requerido')
      .isLength({ min: 3, max: 20 })
      .withMessage('El número de indicio debe tener entre 3 y 20 caracteres')
      .matches(/^[A-Z0-9\-]+$/)
      .withMessage(
        'El número de indicio solo puede contener letras mayúsculas, números y guiones'
      ),
    body('descripcion')
      .trim()
      .notEmpty()
      .withMessage('La descripción es requerida')
      .isLength({ min: 10 })
      .withMessage('La descripción debe tener al menos 10 caracteres'),
    body('color')
      .optional()
      .trim()
      .isLength({ max: 50 })
      .withMessage('El color no puede exceder 50 caracteres'),
    body('tamanio')
      .optional()
      .trim()
      .isLength({ max: 100 })
      .withMessage('El tamaño no puede exceder 100 caracteres'),
    body('peso')
      .optional()
      .trim()
      .isLength({ max: 50 })
      .withMessage('El peso no puede exceder 50 caracteres'),
    body('ubicacion')
      .trim()
      .notEmpty()
      .withMessage('La ubicación es requerida')
      .isLength({ min: 5, max: 255 })
      .withMessage('La ubicación debe tener entre 5 y 255 caracteres'),
    validate,
  ],
  crearIndicio
);

/**
 * @route   GET /api/expedientes/:expediente_id/indicios
 * @desc    Listar indicios de un expediente
 * @access  Private (Todos los roles)
 */
router.get(
  '/expedientes/:expediente_id/indicios',
  [
    authenticate,
    param('expediente_id')
      .isInt({ min: 1 })
      .withMessage('ID de expediente inválido'),
    validate,
  ],
  listarIndicios
);

/**
 * @route   GET /api/indicios/:id
 * @desc    Obtener indicio por ID
 * @access  Private (Todos los roles)
 */
router.get(
  '/indicios/:id',
  [
    authenticate,
    param('id').isInt({ min: 1 }).withMessage('ID de indicio inválido'),
    validate,
  ],
  obtenerIndicio
);

/**
 * @route   PUT /api/indicios/:id
 * @desc    Actualizar indicio
 * @access  Private (TECNICO - solo suyos)
 */
router.put(
  '/indicios/:id',
  [
    authenticate,
    authorize('TECNICO'),
    param('id').isInt({ min: 1 }).withMessage('ID de indicio inválido'),
    body('descripcion')
      .trim()
      .notEmpty()
      .withMessage('La descripción es requerida')
      .isLength({ min: 10 })
      .withMessage('La descripción debe tener al menos 10 caracteres'),
    body('color')
      .optional()
      .trim()
      .isLength({ max: 50 })
      .withMessage('El color no puede exceder 50 caracteres'),
    body('tamanio')
      .optional()
      .trim()
      .isLength({ max: 100 })
      .withMessage('El tamaño no puede exceder 100 caracteres'),
    body('peso')
      .optional()
      .trim()
      .isLength({ max: 50 })
      .withMessage('El peso no puede exceder 50 caracteres'),
    body('ubicacion')
      .trim()
      .notEmpty()
      .withMessage('La ubicación es requerida')
      .isLength({ min: 5, max: 255 })
      .withMessage('La ubicación debe tener entre 5 y 255 caracteres'),
    validate,
  ],
  actualizarIndicio
);

/**
 * @route   DELETE /api/indicios/:id
 * @desc    Eliminar indicio
 * @access  Private (TECNICO - solo suyos)
 */
router.delete(
  '/indicios/:id',
  [
    authenticate,
    authorize('TECNICO'),
    param('id').isInt({ min: 1 }).withMessage('ID de indicio inválido'),
    validate,
  ],
  eliminarIndicio
);

module.exports = router;