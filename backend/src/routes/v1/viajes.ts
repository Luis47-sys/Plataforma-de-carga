/**
 * CargaYa — Rutas de Viajes v1
 */

import { Router } from 'express'
import { body, param } from 'express-validator'
import { authenticate } from '../../middleware/authenticate'
import { authorize }    from '../../middleware/authorize'
import { validate }     from '../../middleware/validate'
import * as viajeController from '../../controllers/viajeController'

const router = Router()

// Autenticación requerida para todas las rutas de viajes
router.use(authenticate)

// GET /api/v1/viajes (Mis viajes activos o historial)
router.get('/', viajeController.getMisViajes)

// GET /api/v1/viajes/:id (Detalle del viaje)
router.get(
  '/:id',
  [param('id').isUUID().withMessage('ID de viaje inválido.')],
  validate,
  viajeController.getViajeById
)

// PATCH /api/v1/viajes/:id/estado (Actualizar estado - Solo Transportista)
router.patch(
  '/:id/estado',
  authorize('transportista'),
  [
    param('id').isUUID().withMessage('ID de viaje inválido.'),
    body('estado')
      .isIn(['en_transito', 'completada', 'cancelada'])
      .withMessage('Estado de viaje no válido. Debe ser "en_transito", "completada" o "cancelada".'),
  ],
  validate,
  viajeController.updateEstado
)

// PATCH /api/v1/viajes/:id/ubicacion (Actualizar coordenadas GPS - Solo Transportista)
router.patch(
  '/:id/ubicacion',
  authorize('transportista'),
  [
    param('id').isUUID().withMessage('ID de viaje inválido.'),
    body('lat').isFloat({ min: -90, max: 90 }).withMessage('Latitud geográfica inválida.'),
    body('lng').isFloat({ min: -180, max: 180 }).withMessage('Longitud geográfica inválida.'),
  ],
  validate,
  viajeController.updateUbicacion
)

export default router
