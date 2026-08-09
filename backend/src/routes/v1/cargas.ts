/**
 * CargaYa — Rutas de Cargas v1
 *
 * Endpoints REST para el módulo de cargas (solo rol empresa).
 *
 *   GET    /api/v1/cargas           → listar cargas de la empresa (paginado)
 *   POST   /api/v1/cargas           → crear nueva carga
 *   GET    /api/v1/cargas/:id       → obtener carga por ID
 *   PUT    /api/v1/cargas/:id       → actualizar carga
 *   DELETE /api/v1/cargas/:id       → cancelar carga (soft delete)
 */

import { Router } from 'express'
import { body, param, query } from 'express-validator'
import { authenticate } from '../../middleware/authenticate'
import { authorize }    from '../../middleware/authorize'
import { validate }     from '../../middleware/validate'
import * as cargaController from '../../controllers/cargaController'

const router = Router()

// ─── Aplicar auth + rol empresa a todo el router ──────────────
router.use(authenticate)
router.use(authorize('empresa'))

// ─── Validadores reutilizables ────────────────────────────────
const origenValidator = body('origen')
  .trim().notEmpty().withMessage('El origen es requerido.')
  .isLength({ max: 255 }).withMessage('Máximo 255 caracteres.')

const destinoValidator = body('destino')
  .trim().notEmpty().withMessage('El destino es requerido.')
  .isLength({ max: 255 }).withMessage('Máximo 255 caracteres.')

const pesoValidator = body('peso')
  .isFloat({ gt: 0 }).withMessage('El peso debe ser un número positivo (kg).')
  .toFloat()

const tipoMercanciaValidator = body('tipo_mercancia')
  .trim().notEmpty().withMessage('El tipo de mercancía es requerido.')
  .isLength({ max: 100 }).withMessage('Máximo 100 caracteres.')

const precioValidator = body('precio')
  .isFloat({ min: 0 }).withMessage('El precio debe ser mayor o igual a cero.')
  .toFloat()

const fechaValidator = body('fecha_carga')
  .isDate({ format: 'YYYY-MM-DD' }).withMessage('La fecha debe tener el formato YYYY-MM-DD.')

const descripcionValidator = body('descripcion')
  .optional()
  .trim()
  .isLength({ max: 1000 }).withMessage('La descripción no puede superar los 1000 caracteres.')

const estadoValidator = body('estado')
  .optional()
  .isIn(['pendiente', 'activa', 'cancelada'])
  .withMessage('Estado inválido. Valores permitidos: pendiente, activa, cancelada.')

const uuidParam = param('id')
  .isUUID().withMessage('El ID debe ser un UUID válido.')

// ─── GET /cargas ──────────────────────────────────────────────
router.get(
  '/',
  [
    query('estado').optional().isIn(['pendiente', 'activa', 'en_transito', 'completada', 'cancelada'])
      .withMessage('Estado de filtro inválido.'),
    query('page').optional().isInt({ min: 1 }).withMessage('Página debe ser un entero positivo.').toInt(),
    query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Límite entre 1 y 50.').toInt(),
  ],
  validate,
  cargaController.list
)

// ─── POST /cargas ─────────────────────────────────────────────
router.post(
  '/',
  [
    origenValidator,
    destinoValidator,
    pesoValidator,
    tipoMercanciaValidator,
    precioValidator,
    fechaValidator,
    descripcionValidator,
    estadoValidator,
  ],
  validate,
  cargaController.create
)

// ─── GET /cargas/:id ──────────────────────────────────────────
router.get('/:id', [uuidParam], validate, cargaController.show)

// ─── PUT /cargas/:id ──────────────────────────────────────────
router.put(
  '/:id',
  [
    uuidParam,
    // Todos los campos son opcionales en update
    body('origen').optional().trim().notEmpty().withMessage('El origen no puede estar vacío.')
      .isLength({ max: 255 }),
    body('destino').optional().trim().notEmpty().withMessage('El destino no puede estar vacío.')
      .isLength({ max: 255 }),
    body('peso').optional({ checkFalsy: true }).isFloat({ gt: 0 }).withMessage('El peso debe ser positivo.').toFloat(),
    body('tipo_mercancia').optional().trim().notEmpty().isLength({ max: 100 }),
    body('precio').optional({ checkFalsy: true }).isFloat({ min: 0 }).withMessage('El precio debe ser ≥ 0.').toFloat(),
    body('fecha_carga').optional({ checkFalsy: true }).isDate({ format: 'YYYY-MM-DD' })
      .withMessage('Formato de fecha inválido. Use YYYY-MM-DD.'),
    descripcionValidator,
    estadoValidator,
  ],
  validate,
  cargaController.update
)

// ─── DELETE /cargas/:id ───────────────────────────────────────
router.delete('/:id', [uuidParam], validate, cargaController.remove)

export default router
