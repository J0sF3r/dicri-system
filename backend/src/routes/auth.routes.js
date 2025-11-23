// =============================================
// Rutas de Autenticación
// =============================================

const express = require('express');
const { body } = require('express-validator');
const { validate } = require('../middleware/validator');
const { authenticate } = require('../middleware/auth');
const {
  login,
  getProfile,
  changePassword,
  verifyToken,
} = require('../controllers/auth.controller');

const router = express.Router();

/**
 * @route   POST /api/auth/login
 * @desc    Login de usuario
 * @access  Public
 */
router.post(
  '/login',
  [
    body('email')
      .isEmail()
      .withMessage('Debe proporcionar un email válido')
      .normalizeEmail(),
    body('password')
      .notEmpty()
      .withMessage('La contraseña es requerida')
      .isLength({ min: 6 })
      .withMessage('La contraseña debe tener al menos 6 caracteres'),
    validate,
  ],
  login
);

/**
 * @route   GET /api/auth/profile
 * @desc    Obtener perfil del usuario autenticado
 * @access  Private
 */
router.get('/profile', authenticate, getProfile);

/**
 * @route   PUT /api/auth/change-password
 * @desc    Cambiar contraseña
 * @access  Private
 */
router.put(
  '/change-password',
  [
    authenticate,
    body('currentPassword')
      .notEmpty()
      .withMessage('La contraseña actual es requerida'),
    body('newPassword')
      .notEmpty()
      .withMessage('La nueva contraseña es requerida')
      .isLength({ min: 6 })
      .withMessage('La nueva contraseña debe tener al menos 6 caracteres')
      .custom((value, { req }) => {
        if (value === req.body.currentPassword) {
          throw new Error(
            'La nueva contraseña debe ser diferente a la actual'
          );
        }
        return true;
      }),
    body('confirmPassword')
      .notEmpty()
      .withMessage('Debe confirmar la nueva contraseña')
      .custom((value, { req }) => {
        if (value !== req.body.newPassword) {
          throw new Error('Las contraseñas no coinciden');
        }
        return true;
      }),
    validate,
  ],
  changePassword
);

/**
 * @route   GET /api/auth/verify
 * @desc    Verificar si el token es válido
 * @access  Private
 */
router.get('/verify', authenticate, verifyToken);

module.exports = router;