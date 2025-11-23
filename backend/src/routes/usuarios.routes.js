// =============================================
// Rutas de Usuarios
// =============================================

const express = require('express');
const { body, param, query } = require('express-validator');
const { validate } = require('../middleware/validator');
const { authenticate, authorize } = require('../middleware/auth');
const {
  listarUsuarios,
  obtenerUsuario,
  crearUsuario,
  actualizarUsuario,
  cambiarEstadoUsuario,
  listarRoles,
} = require('../controllers/usuarios.controller');

const router = express.Router();

/**
 * @route   GET /api/usuarios/roles
 * @desc    Listar roles disponibles
 * @access  Private (ADMIN, COORDINADOR)
 */
router.get(
  '/roles',
  authenticate,
  authorize('ADMIN', 'COORDINADOR'),
  listarRoles
);

/**
 * @route   GET /api/usuarios
 * @desc    Listar usuarios con filtro opcional por rol
 * @access  Private (ADMIN, COORDINADOR)
 */
router.get(
  '/',
  [
    authenticate,
    authorize('ADMIN', 'COORDINADOR'),
    query('rol_id')
      .optional()
      .isInt({ min: 1 })
      .withMessage('El rol_id debe ser un número válido'),
    validate,
  ],
  listarUsuarios
);

/**
 * @route   GET /api/usuarios/:id
 * @desc    Obtener usuario por ID
 * @access  Private (ADMIN, COORDINADOR)
 */
router.get(
  '/:id',
  [
    authenticate,
    authorize('ADMIN', 'COORDINADOR'),
    param('id').isInt({ min: 1 }).withMessage('ID de usuario inválido'),
    validate,
  ],
  obtenerUsuario
);

/**
 * @route   POST /api/usuarios
 * @desc    Crear nuevo usuario
 * @access  Private (ADMIN)
 */
router.post(
  '/',
  [
    authenticate,
    authorize('ADMIN'),
    body('nombre')
      .trim()
      .notEmpty()
      .withMessage('El nombre es requerido')
      .isLength({ min: 2, max: 100 })
      .withMessage('El nombre debe tener entre 2 y 100 caracteres'),
    body('apellido')
      .trim()
      .notEmpty()
      .withMessage('El apellido es requerido')
      .isLength({ min: 2, max: 100 })
      .withMessage('El apellido debe tener entre 2 y 100 caracteres'),
    body('email')
      .isEmail()
      .withMessage('Debe proporcionar un email válido')
      .normalizeEmail(),
    body('password')
      .notEmpty()
      .withMessage('La contraseña es requerida')
      .isLength({ min: 6 })
      .withMessage('La contraseña debe tener al menos 6 caracteres')
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
      .withMessage(
        'La contraseña debe contener al menos una mayúscula, una minúscula, un número y un carácter especial'
      ),
    body('rol_id')
      .isInt({ min: 1, max: 3 })
      .withMessage('Debe seleccionar un rol válido'),
    validate,
  ],
  crearUsuario
);

/**
 * @route   PUT /api/usuarios/:id
 * @desc    Actualizar usuario
 * @access  Private (ADMIN)
 */
router.put(
  '/:id',
  [
    authenticate,
    authorize('ADMIN'),
    param('id').isInt({ min: 1 }).withMessage('ID de usuario inválido'),
    body('nombre')
      .trim()
      .notEmpty()
      .withMessage('El nombre es requerido')
      .isLength({ min: 2, max: 100 })
      .withMessage('El nombre debe tener entre 2 y 100 caracteres'),
    body('apellido')
      .trim()
      .notEmpty()
      .withMessage('El apellido es requerido')
      .isLength({ min: 2, max: 100 })
      .withMessage('El apellido debe tener entre 2 y 100 caracteres'),
    body('email')
      .isEmail()
      .withMessage('Debe proporcionar un email válido')
      .normalizeEmail(),
    body('rol_id')
      .isInt({ min: 1, max: 3 })
      .withMessage('Debe seleccionar un rol válido'),
    validate,
  ],
  actualizarUsuario
);

/**
 * @route   PATCH /api/usuarios/:id/estado
 * @desc    Activar/Desactivar usuario
 * @access  Private (ADMIN)
 */
router.patch(
  '/:id/estado',
  [
    authenticate,
    authorize('ADMIN'),
    param('id').isInt({ min: 1 }).withMessage('ID de usuario inválido'),
    body('activo')
      .isBoolean()
      .withMessage('El campo activo debe ser true o false'),
    validate,
  ],
  cambiarEstadoUsuario
);

module.exports = router;