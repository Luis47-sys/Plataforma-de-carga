/**
 * CargaYa — Rutas: Directorio de Transportistas v1
 *
 *   GET /api/v1/transportistas → lista de transportistas activos (solo empresa)
 */

import { Router } from 'express'
import { authenticate } from '../../middleware/authenticate'
import { authorize }    from '../../middleware/authorize'
import * as transportistasDirectorioController from '../../controllers/transportistasDirectorioController'

const router = Router()

router.use(authenticate)
router.get('/', authorize('empresa'), transportistasDirectorioController.list)

export default router
