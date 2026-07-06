/**
 * CargaYa — Configuración de CORS
 *
 * Define qué orígenes pueden acceder a la API.
 * Los orígenes se leen desde variables de entorno para
 * poder cambiarlos entre desarrollo, staging y producción
 * sin tocar el código.
 */

import type { CorsOptions } from 'cors'
import { env, isDevelopment } from './env'

export const corsOptions: CorsOptions = {
  origin: (origin, callback) => {
    // En desarrollo, también permitir requests sin origin (ej: curl, Postman)
    if (isDevelopment && !origin) {
      return callback(null, true)
    }

    if (!origin || env.ALLOWED_ORIGINS.includes(origin)) {
      callback(null, true)
    } else {
      callback(new Error(`CORS: Origen no permitido → ${origin}`))
    }
  },
  credentials: true,           // Permite cookies y headers de auth
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'X-Requested-With',
    'X-Request-ID',
  ],
  exposedHeaders: ['X-Total-Count', 'X-Page', 'X-Per-Page'],
  maxAge: 86_400,             // Cache preflight por 24h
}
