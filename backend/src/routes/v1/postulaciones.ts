/**
 * CargaYa — Rutas de Postulaciones v1
 */

import { Router } from 'express'
import { body, param } from 'express-validator'
import { authenticate } from '../../middleware/authenticate'
import { authorize }    from '../../middleware/authorize'
import { validate }     from '../../middleware/validate'
import * as ctrl from '../../controllers/postulacionController'

const router = Router()

router.use(authenticate)

const uuid = (name: string) => param(name).isUUID().withMessage(`El campo ${name} debe ser un UUID válido.`)

// ─── Rutas para Transportistas ─────────────────────────────────
router.post(
  '/',
  authorize('transportista'),
  [
    body('carga_id').isUUID().withMessage('El ID de carga es requerido y debe ser un UUID válido.')
  ],
  validate,
  ctrl.postular
)

router.delete(
  '/:carga_id',
  authorize('transportista'),
  [
    uuid('carga_id')
  ],
  validate,
  ctrl.cancelar
)

router.get(
  '/mis-postulaciones',
  authorize('transportista'),
  ctrl.listMisPostulaciones
)

// ─── Rutas para Empresas ───────────────────────────────────────
router.get(
  '/carga/:carga_id',
  authorize('empresa'),
  [
    uuid('carga_id')
  ],
  validate,
  ctrl.listPorCarga
)

router.post(
  '/:id/aceptar',
  authorize('empresa'),
  [
    uuid('id')
  ],
  validate,
  ctrl.aceptar
)

export default router
