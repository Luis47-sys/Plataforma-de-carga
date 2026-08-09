/**
 * CargaYa — Rutas de autenticación v1
 *
 * Monta los endpoints de auth con sus validaciones y middlewares.
 *
 *   POST /api/v1/auth/register
 *   POST /api/v1/auth/login
 *   POST /api/v1/auth/logout
 *   GET  /api/v1/auth/me
 *   POST /api/v1/auth/refresh
 */

import { Router } from 'express'
import { body } from 'express-validator'
import * as authController from '../../controllers/authController'
import { authenticate } from '../../middleware/authenticate'
import { validate } from '../../middleware/validate'

const router = Router()

// ─── Validadores reutilizables ────────────────────────────────
const emailValidator = body('email')
  .trim()
  .isEmail().withMessage('Ingresa un correo electrónico válido.')
  .normalizeEmail()

const passwordValidator = body('password')
  .isLength({ min: 8 }).withMessage('La contraseña debe tener al menos 8 caracteres.')
  .matches(/[A-Z]/).withMessage('La contraseña debe incluir al menos una mayúscula.')
  .matches(/[0-9]/).withMessage('La contraseña debe incluir al menos un número.')

// ─── POST /register ───────────────────────────────────────────
router.post(
  '/register',
  [
    emailValidator,
    passwordValidator,

    body('role')
      .isIn(['empresa', 'transportista'])
      .withMessage('El rol debe ser "empresa" o "transportista".'),

    // Campos de empresa
    body('razon_social')
      .if(body('role').equals('empresa'))
      .trim().notEmpty().withMessage('La razón social es requerida.')
      .isLength({ max: 255 }).withMessage('La razón social es muy larga.'),

    body('ruc')
      .if(body('role').equals('empresa'))
      .trim().notEmpty().withMessage('El RUC es requerido.')
      .isLength({ min: 11, max: 11 }).withMessage('El RUC debe tener exactamente 11 dígitos.')
      .isNumeric().withMessage('El RUC solo debe contener números.'),

    // Campos de transportista
    body('nombre_completo')
      .if(body('role').equals('transportista'))
      .trim().notEmpty().withMessage('El nombre completo es requerido.')
      .isLength({ max: 255 }).withMessage('El nombre es muy largo.'),

    body('dni')
      .if(body('role').equals('transportista'))
      .trim().notEmpty().withMessage('El DNI es requerido.')
      .isLength({ min: 8, max: 8 }).withMessage('El DNI debe tener exactamente 8 dígitos.')
      .isNumeric().withMessage('El DNI solo debe contener números.'),
  ],
  validate,
  authController.register
)

// ─── POST /login ──────────────────────────────────────────────
router.post(
  '/login',
  [
    emailValidator,
    body('password').notEmpty().withMessage('La contraseña es requerida.'),
  ],
  validate,
  authController.login
)

// ─── POST /logout ─────────────────────────────────────────────
router.post('/logout', authenticate, authController.logout)

// ─── GET /me ──────────────────────────────────────────────────
router.get('/me', authenticate, authController.me)

// ─── POST /refresh ────────────────────────────────────────────
router.post(
  '/refresh',
  [body('refreshToken').notEmpty().withMessage('El refresh token es requerido.')],
  validate,
  authController.refresh
)

// ─── POST /change-password ────────────────────────────────────
router.post(
  '/change-password',
  authenticate,
  [
    body('currentPassword').notEmpty().withMessage('La contraseña actual es requerida.'),
    body('newPassword')
      .isLength({ min: 8 }).withMessage('La nueva contraseña debe tener al menos 8 caracteres.')
      .matches(/[A-Z]/).withMessage('La nueva contraseña debe incluir al menos una mayúscula.')
      .matches(/[0-9]/).withMessage('La nueva contraseña debe incluir al menos un número.'),
  ],
  validate,
  authController.changePassword
)

export default router
