/**
 * CargaYa — Middleware: Logger de requests HTTP
 *
 * Usa `morgan` para registrar todas las requests entrantes.
 * - Desarrollo: formato colorido y detallado ('dev')
 * - Producción: formato compacto estándar ('combined')
 *
 * Se aplica globalmente en app.ts antes de las rutas.
 */

import morgan from 'morgan'
import type { RequestHandler } from 'express'
import { isDevelopment } from '../config/env'

export const requestLogger: RequestHandler = isDevelopment
  ? morgan('dev')
  : morgan('combined')
