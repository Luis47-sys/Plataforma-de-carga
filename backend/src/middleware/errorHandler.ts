/**
 * CargaYa — Middleware: Manejador global de errores
 *
 * Intercepta todos los errores que los controladores pasen
 * al método `next(error)` de Express.
 *
 * Garantiza que los errores siempre retornen el formato
 * estándar de respuesta definido en responseFormatter.
 *
 * IMPORTANTE: Debe registrarse DESPUÉS de todas las rutas en app.ts
 * y debe tener exactamente 4 parámetros para que Express lo reconozca
 * como error handler.
 */

import type { Request, Response, NextFunction } from 'express'
import type { HttpError } from '../types'
import { isDevelopment } from '../config/env'

export const errorHandler = (
  error: HttpError | Error,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction
): void => {
  // Determinar el status code
  const status = 'status' in error && error.status ? error.status : 500

  // En desarrollo, loguear el stack completo
  if (isDevelopment) {
    console.error(`[ERROR] ${req.method} ${req.path}`, {
      status,
      message: error.message,
      stack: error.stack,
    })
  } else {
    // En producción, solo loguear sin exponer el stack
    console.error(`[ERROR] ${req.method} ${req.path} → ${status}: ${error.message}`)
  }

  // Respuesta al cliente
  res.status(status).json({
    success: false,
    message: status === 500 && !isDevelopment
      ? 'Error interno del servidor'  // Ocultar detalles en producción
      : error.message,
    ...(isDevelopment && { stack: error.stack }),
    ...('errors' in error && error.errors ? { errors: error.errors } : {}),
  })
}

/**
 * Crea un HttpError tipado con status code.
 * Uso: throw createHttpError(404, 'Usuario no encontrado')
 */
export const createHttpError = (status: number, message: string): HttpError => {
  const error = new Error(message) as HttpError
  error.status = status
  return error
}
