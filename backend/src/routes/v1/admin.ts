/**
 * CargaYa — Rutas de Administrador v1
 *
 * Endpoints exclusivos del rol 'admin'.
 * Todos requieren authenticate + authorize('admin').
 *
 *   GET /api/v1/admin/stats → estadísticas globales del sistema
 */

import { Router } from 'express'
import type { Response } from 'express'
import { authenticate } from '../../middleware/authenticate'
import { authorize }     from '../../middleware/authorize'
import { query }         from '../../config/database'
import { ok }            from '../../utils/responseFormatter'
import type { AuthenticatedRequest } from '../../types'

const router = Router()

// Aplicar auth + admin a todo el router
router.use(authenticate)
router.use(authorize('admin'))

// ─── GET /admin/stats ─────────────────────────────────────────
/**
 * Retorna conteos globales del sistema para el dashboard de admin.
 * Ejecuta todas las queries en paralelo para minimizar latencia.
 */
router.get('/stats', async (_req: AuthenticatedRequest, res: Response): Promise<void> => {
  const [totalResult, empresaResult, transportistaResult] = await Promise.all([
    query<{ count: string }>('SELECT COUNT(*) AS count FROM users WHERE is_active = TRUE'),
    query<{ count: string }>('SELECT COUNT(*) AS count FROM users WHERE role = $1 AND is_active = TRUE', ['empresa']),
    query<{ count: string }>('SELECT COUNT(*) AS count FROM users WHERE role = $1 AND is_active = TRUE', ['transportista']),
  ])

  ok(res, {
    total_usuarios:    parseInt(totalResult.rows[0]?.count      ?? '0', 10),
    empresas:          parseInt(empresaResult.rows[0]?.count    ?? '0', 10),
    transportistas:    parseInt(transportistaResult.rows[0]?.count ?? '0', 10),
    cargas_activas:    0,   // Sprint 4
    ofertas_activas:   0,   // Sprint 5
    ingresos_mes:      0,   // Sprint 7
  })
})

export default router
