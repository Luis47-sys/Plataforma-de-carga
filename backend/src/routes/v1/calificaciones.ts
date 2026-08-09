/**
 * CargaYa — Rutas de Calificaciones v1
 *
 *   POST /api/v1/calificaciones                    → empresa califica un viaje completado
 *   GET  /api/v1/calificaciones/transportista/:id   → resumen + lista de calificaciones de un transportista
 *   GET  /api/v1/calificaciones/viaje/:viajeId      → calificación de un viaje específico (si existe)
 */

import { Router } from 'express'
import { body, param } from 'express-validator'
import { authenticate } from '../../middleware/authenticate'
import { authorize }    from '../../middleware/authorize'
import { validate }     from '../../middleware/validate'
import * as calificacionController from '../../controllers/calificacionController'

const router = Router()

router.use(authenticate)

router.post(
  '/',
  authorize('empresa'),
  [
    body('viaje_id').isUUID().withMessage('El ID de viaje es requerido y debe ser un UUID válido.'),
    body('puntuacion').isInt({ min: 1, max: 5 }).withMessage('La puntuación debe ser un número entre 1 y 5.').toInt(),
    body('comentario').optional().trim().isLength({ max: 500 }).withMessage('El comentario no puede superar los 500 caracteres.'),
  ],
  validate,
  calificacionController.create
)

router.get(
  '/transportista/:id',
  [param('id').isUUID().withMessage('ID de transportista inválido.')],
  validate,
  calificacionController.listByTransportista
)

router.get(
  '/viaje/:viajeId',
  [param('viajeId').isUUID().withMessage('ID de viaje inválido.')],
  validate,
  calificacionController.getByViaje
)

export default router
