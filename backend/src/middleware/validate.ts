/**
 * CargaYa — Middleware: Validación de inputs (express-validator)
 *
 * Wrapper que ejecuta express-validator y retorna los errores
 * en el formato estándar de la API si los hay.
 *
 * Uso:
 *   router.post('/register',
 *     [...validators],
 *     validate,
 *     authController.register
 *   )
 */

import { validationResult } from 'express-validator'
import type { Request, Response, NextFunction } from 'express'
import { badRequest } from '../utils/responseFormatter'

export const validate = (req: Request, res: Response, next: NextFunction): void => {
  const errors = validationResult(req)

  if (!errors.isEmpty()) {
    // Agrupar errores por campo
    const grouped: Record<string, string[]> = {}
    for (const error of errors.array()) {
      const field = 'path' in error ? (error.path as string) : 'general'
      if (!grouped[field]) grouped[field] = []
      grouped[field].push(error.msg as string)
    }

    badRequest(res, 'Error de validación. Revisa los campos.', grouped)
    return
  }

  next()
}
