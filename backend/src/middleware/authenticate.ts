/**
 * CargaYa — Middleware: Autenticación JWT
 *
 * Verifica el token Bearer en el header Authorization.
 * Popula `req.user` con los datos del payload JWT.
 *
 * Uso en rutas:
 *   router.get('/me', authenticate, authController.me)
 */

import type { Response, NextFunction } from 'express'
import type { AuthenticatedRequest } from '../types'
import { verifyToken } from '../services/authService'
import { tokenRevocationService } from '../services/tokenRevocationService'
import { unauthorized } from '../utils/responseFormatter'

export const authenticate = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const authHeader = req.headers.authorization

  if (!authHeader?.startsWith('Bearer ')) {
    unauthorized(res, 'Token de autenticación requerido.')
    return
  }

  const token = authHeader.split(' ')[1]!

  // C-02 Fix: Verificar asíncronamente si el token ha sido revocado (compatible con Memory, Redis y Postgres)
  const isRevoked = await tokenRevocationService.isTokenRevoked(token)
  if (isRevoked) {
    unauthorized(res, 'Token revocado o sesión cerrada.')
    return
  }


  try {
    const payload = verifyToken(token)

    if (payload.type !== 'access') {
      unauthorized(res, 'Token de acceso inválido.')
      return
    }


    req.user = {
      id:    payload.sub,
      email: payload.email,
      role:  payload.role,
    }

    next()
  } catch {
    // verifyToken ya lanza createHttpError, pero lo capturamos aquí
    // para devolver 401 en lugar de 500
    unauthorized(res, 'Token inválido o expirado.')
  }
}
