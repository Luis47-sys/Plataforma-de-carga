/**
 * CargaYa — Rutas de Marketplace v1
 *
 * GET /api/v1/marketplace           → listar cargas activas del marketplace
 */

import { Router } from 'express'
import { query } from 'express-validator'
import { authenticate } from '../../middleware/authenticate'
import { authorize }    from '../../middleware/authorize'
import { validate }     from '../../middleware/validate'
import * as marketplaceController from '../../controllers/marketplaceController'

const router = Router()

// ─── Aplicar auth + rol transportista al marketplace ──────────
router.use(authenticate)
router.use(authorize('transportista'))

router.get(
  '/',
  [
    query('origen').optional().trim(),
    query('destino').optional().trim(),
    query('fecha_carga').optional().isDate({ format: 'YYYY-MM-DD' }).withMessage('Formato de fecha inválido (YYYY-MM-DD).'),
    query('peso_max').optional().isFloat({ gt: 0 }).withMessage('El peso máximo debe ser mayor a cero.').toFloat(),
    query('tipo_mercancia').optional().trim(),
    query('precio_min').optional().isFloat({ min: 0 }).withMessage('El precio mínimo debe ser mayor o igual a cero.').toFloat(),
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 50 }).toInt(),
  ],
  validate,
  marketplaceController.listMarketplace
)

export default router
