/**
 * CargaYa — Rutas de Recomendaciones v1
 *
 * GET /api/v1/recommendations → Obtener recomendaciones inteligentes de carga por geolocalización
 */

import { Router } from 'express'
import { query } from 'express-validator'
import { authenticate } from '../../middleware/authenticate'
import { authorize }    from '../../middleware/authorize'
import { validate }     from '../../middleware/validate'
import * as recommendationController from '../../controllers/recommendationController'

const router = Router()

// ─── Aplicar auth + rol transportista ─────────────────────────
router.use(authenticate)
router.use(authorize('transportista'))

router.get(
  '/',
  [
    query('destino').trim().notEmpty().withMessage('El parámetro destino es requerido para calcular recomendaciones.'),
    query('origen').optional().trim(),
    query('radius_km').optional().isFloat({ gt: 0 }).withMessage('El radio de búsqueda debe ser un número positivo (km).').toFloat(),
    query('peso_max').optional().isFloat({ gt: 0 }).withMessage('El peso máximo debe ser mayor a cero.').toFloat(),
    query('tipo_mercancia').optional().trim(),
    query('precio_min').optional().isFloat({ min: 0 }).withMessage('El precio mínimo debe ser mayor o igual a cero.').toFloat(),
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 50 }).toInt(),
  ],
  validate,
  recommendationController.getRecommendations
)

export default router
