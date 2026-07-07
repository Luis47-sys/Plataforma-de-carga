/**
 * CargaYa — Middleware: Autorización por roles
 *
 * Factory que genera un middleware de autorización para roles específicos.
 * Debe usarse DESPUÉS de `authenticate`.
 *
 * Uso:
 *   router.post('/cargas', authenticate, authorize('empresa'), cargaController.create)
 *   router.get('/admin',   authenticate, authorize('admin'), adminController.dashboard)
 *   router.get('/rutas',   authenticate, authorize('empresa', 'transportista'), rutaController.list)
 */

import type { Response, NextFunction } from 'express'
import type { AuthenticatedRequest, UserRole } from '../types'
import { forbidden } from '../utils/responseFormatter'

export const authorize = (...roles: UserRole[]) =>
  (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      forbidden(res, 'No autenticado.')
      return
    }

    if (!roles.includes(req.user.role)) {
      forbidden(
        res,
        `Acceso denegado. Se requiere rol: ${roles.join(' o ')}.`
      )
      return
    }

    next()
  }
