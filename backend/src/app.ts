/**
 * CargaYa — Express App
 *
 * Configura la aplicación Express con todos los middlewares globales.
 * Este archivo NO inicia el servidor (eso lo hace server.ts).
 * Separarlos permite hacer tests sin levantar un puerto real.
 *
 * Orden de middlewares (importa el orden en Express):
 * 1. Seguridad (helmet)
 * 2. CORS
 * 3. Rate limiting
 * 4. Parsers (JSON, URL-encoded)
 * 5. Logger
 * 6. Rutas
 * 7. 404 handler
 * 8. Error handler (siempre al final)
 */

import 'express-async-errors'
import express, { type Request, type Response, type NextFunction } from 'express'
import cors from 'cors'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'

import { corsOptions } from './config/cors'
import { requestLogger } from './middleware/requestLogger'
import { errorHandler, createHttpError } from './middleware/errorHandler'
import v1Router from './routes/v1'
import { env, isProduction } from './config/env'

const app = express()

// Esta es una API privada y dinámica (datos por usuario, se consulta con
// polling). Desactivamos el ETag automático de Express: sin esto, dos
// respuestas idénticas devuelven 304 con el body vacío ante un
// If-None-Match, y el frontend termina sin datos que mostrar (p.ej. el
// centro de notificaciones se queda "vacío" tras el primer poll).
app.set('etag', false)

// ─── 1. Seguridad ─────────────────────────────────────────────
app.use(helmet())

// No cachear ninguna respuesta de la API — cada request debe traer datos frescos.
app.use((_req: Request, res: Response, next: NextFunction) => {
  res.set('Cache-Control', 'no-store')
  next()
})

// ─── 2. CORS ──────────────────────────────────────────────────
app.use(cors(corsOptions))
app.options('*', cors(corsOptions)) // Pre-flight para todos los endpoints

// ─── 3. Rate limiting ─────────────────────────────────────────
// C-01 Fix: Límite global omite polling de chat; chat tiene un limiter dedicado.
// En producción varios usuarios reales pueden compartir IP (NAT/proxy) y una
// sola pestaña activa ya genera decenas de requests por el polling de
// notificaciones + navegación normal, así que el límite va más alto que un
// mínimo de "anti-abuso" clásico. En desarrollo (o testing automatizado
// compartiendo la misma IP local) el límite es mucho más permisivo.
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: isProduction ? 600 : 5000,
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) =>
    req.originalUrl.includes('/chat/conversaciones') ||
    req.originalUrl.includes('/chat/unread-count') ||
    req.originalUrl.includes('/notificaciones'),
  message: {
    success: false,
    message: 'Demasiadas solicitudes. Intenta nuevamente en 15 minutos.',
  },
})
app.use(globalLimiter)

// Limiter dedicado para endpoints de mensajería (soporta polling continuo cada 3s)
const chatLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 2000,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Demasiadas solicitudes en el chat. Intenta nuevamente en unos minutos.',
  },
})
app.use(`/api/${env.API_VERSION}/chat`, chatLimiter)


// ─── 4. Parsers ───────────────────────────────────────────────
app.use(express.json({ limit: '1mb' }))
app.use(express.urlencoded({ extended: true, limit: '1mb' }))

// ─── 5. Logger ────────────────────────────────────────────────
app.use(requestLogger)

// ─── 6. Rutas ─────────────────────────────────────────────────
app.use(`/api/${env.API_VERSION}`, v1Router)

// Redirect raíz a health check (útil para verificación rápida)
app.get('/', (_req: Request, res: Response) => {
  res.redirect(`/api/${env.API_VERSION}/health`)
})

// ─── 7. 404 handler ───────────────────────────────────────────
app.use((_req: Request, _res: Response, next: NextFunction) => {
  next(createHttpError(404, `Ruta no encontrada: ${_req.method} ${_req.path}`))
})

// ─── 8. Error handler (siempre último) ───────────────────────
app.use(errorHandler)

export default app
