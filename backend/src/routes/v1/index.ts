/**
 * CargaYa — Rutas v1: Router principal
 *
 * Agrega todos los sub-routers de la versión 1 de la API.
 * Actualmente solo expone el endpoint de health check.
 *
 * Conforme se desarrollen nuevas features (sprints futuros),
 * se agregará cada router aquí sin modificar app.ts:
 *
 *   router.use('/auth',          authRouter)          // Sprint 2
 *   router.use('/users',         userRouter)          // Sprint 2
 *   router.use('/cargas',        cargaRouter)         // Sprint 3
 *   router.use('/transportistas', transportistaRouter) // Sprint 4
 *   router.use('/rutas',         rutaRouter)          // Sprint 4
 *   router.use('/ofertas',       ofertaRouter)        // Sprint 5
 */

import { Router, type Request, type Response } from 'express'
import { env } from '../../config/env'
import { ensureConnection } from '../../config/database'
import { ok } from '../../utils/responseFormatter'
import authRouter   from './auth'
import adminRouter  from './admin'
import cargasRouter from './cargas'
import { vehiculosRouter, rutasRouter, perfilRouter } from './transportista'
import marketplaceRouter from './marketplace'

const router = Router()

// ─── Auth ─────────────────────────────────────────────────────
router.use('/auth',     authRouter)

// ─── Admin (Sprint 3) ────────────────────────────────────
router.use('/admin',    adminRouter)

// ─── Cargas (Sprint 4) ───────────────────────────────────
router.use('/cargas',   cargasRouter)

// ─── Sprint 5: Transportista ──────────────────────────────
router.use('/vehiculos', vehiculosRouter)
router.use('/rutas',     rutasRouter)
router.use('/perfil',    perfilRouter)

// ─── Sprint 6: Marketplace ───────────────────────────────
router.use('/marketplace', marketplaceRouter)

// ─── Sprint 7: Postulaciones ─────────────────────────────
import postulacionesRouter from './postulaciones'
router.use('/postulaciones', postulacionesRouter)

// ─── Sprint 9: Motor de Geolocalización y Recomendaciones ───
import recommendationsRouter from './recommendations'
router.use('/recommendations', recommendationsRouter)

// ─── Sprint 10: Módulo de Gestión y Seguimiento de Viajes ────
import viajesRouter from './viajes'
router.use('/viajes', viajesRouter)

// ─── Sprint 11: Sistema de Mensajería Privada (Chat) ─────────
import chatRouter from './chat'
router.use('/chat', chatRouter)

// ─── Sprint 12: Dashboard Ejecutivo (Final MVP) ───────────────
import dashboardRouter from './dashboard'
router.use('/dashboard', dashboardRouter)

// ─── Centro de Notificaciones ─────────────────────────────────
import notificacionesRouter from './notificaciones'
router.use('/notificaciones', notificacionesRouter)

// ─── Directorio de Transportistas (para empresas) ─────────────
import transportistasRouter from './transportistas'
router.use('/transportistas', transportistasRouter)

// ─── Calificaciones ────────────────────────────────────────────
import calificacionesRouter from './calificaciones'
router.use('/calificaciones', calificacionesRouter)







// ─── Health Check ─────────────────────────────────────────────
/**
 * GET /api/v1/health
 * Verifica que el servidor y la base de datos estén operativos.
 * Usado por Docker healthchecks, monitoring y CI/CD.
 */
router.get('/health', async (_req: Request, res: Response): Promise<void> => {
  let dbStatus: 'ok' | 'error' = 'error'
  let dbLatency: number | null = null

  try {
    const start = Date.now()
    const connected = await ensureConnection()
    dbLatency = Date.now() - start
    dbStatus = connected ? 'ok' : 'error'
  } catch {
    dbStatus = 'error'
  }

  const payload = {
    status: 'ok',
    version: env.API_VERSION,
    environment: env.NODE_ENV,
    provider: 'neon',
    timestamp: new Date().toISOString(),
    services: {
      database: {
        status: dbStatus,
        latency: dbLatency !== null ? `${dbLatency}ms` : null,
        provider: 'neon-postgresql',
      },
    },
    uptime: `${Math.floor(process.uptime())}s`,
  }

  ok(res, payload, 'CargaYa API operativa ✅')
})

export default router
