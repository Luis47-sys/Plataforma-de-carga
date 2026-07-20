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
 * Retorna conteos globales reales del sistema para el dashboard de admin.
 */
router.get('/stats', async (_req: AuthenticatedRequest, res: Response): Promise<void> => {
  const [totalResult, empresaResult, transportistaResult, cargasActivasResult, viajesActivosResult, ingresosResult] = await Promise.all([
    query<{ count: string }>('SELECT COUNT(*) AS count FROM users WHERE is_active = TRUE'),
    query<{ count: string }>('SELECT COUNT(*) AS count FROM users WHERE role = $1 AND is_active = TRUE', ['empresa']),
    query<{ count: string }>('SELECT COUNT(*) AS count FROM users WHERE role = $1 AND is_active = TRUE', ['transportista']),
    query<{ count: string }>("SELECT COUNT(*) AS count FROM cargas WHERE estado IN ('pendiente', 'activa')"),
    query<{ count: string }>("SELECT COUNT(*) AS count FROM viajes WHERE estado IN ('asignada', 'en_transito')"),
    query<{ total: string }>("SELECT COALESCE(SUM(precio), 0) AS total FROM cargas WHERE estado = 'completada'"),
  ])

  ok(res, {
    total_usuarios:    parseInt(totalResult.rows[0]?.count      ?? '0', 10),
    empresas:          parseInt(empresaResult.rows[0]?.count    ?? '0', 10),
    transportistas:    parseInt(transportistaResult.rows[0]?.count ?? '0', 10),
    cargas_activas:    parseInt(cargasActivasResult.rows[0]?.count ?? '0', 10),
    ofertas_activas:   parseInt(viajesActivosResult.rows[0]?.count ?? '0', 10),
    ingresos_mes:      parseFloat(ingresosResult.rows[0]?.total ?? '0'),
  })
})

export default router

