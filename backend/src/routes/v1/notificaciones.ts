/**
 * CargaYa — Rutas de Notificaciones v1
 *
 *   GET /api/v1/notificaciones → items recientes + contador para empresa/transportista
 */

import { Router } from 'express'
import { authenticate } from '../../middleware/authenticate'
import * as notificacionController from '../../controllers/notificacionController'

const router = Router()

router.use(authenticate)
router.get('/', notificacionController.list)

export default router
