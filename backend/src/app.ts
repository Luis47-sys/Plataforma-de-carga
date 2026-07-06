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

import express, { type Request, type Response, type NextFunction } from 'express'
import cors from 'cors'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'

import { corsOptions } from './config/cors'
import { requestLogger } from './middleware/requestLogger'
import { errorHandler, createHttpError } from './middleware/errorHandler'
import v1Router from './routes/v1'
import { env } from './config/env'

const app = express()

// ─── 1. Seguridad ─────────────────────────────────────────────
app.use(helmet())

// ─── 2. CORS ──────────────────────────────────────────────────
app.use(cors(corsOptions))
app.options('*', cors(corsOptions)) // Pre-flight para todos los endpoints

// ─── 3. Rate limiting ─────────────────────────────────────────
// Límite global: 100 requests por IP cada 15 minutos
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Demasiadas solicitudes. Intenta nuevamente en 15 minutos.',
  },
})
app.use(globalLimiter)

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
