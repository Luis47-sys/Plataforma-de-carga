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
import { verifyToken, isTokenRevoked } from '../services/authService'
import { unauthorized } from '../utils/responseFormatter'

export const authenticate = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void => {
  const authHeader = req.headers.authorization

  if (!authHeader?.startsWith('Bearer ')) {
    unauthorized(res, 'Token de autenticación requerido.')
    return
  }

  const token = authHeader.split(' ')[1]!

  // C-02 Fix: Verificar si el token ha sido revocado en la blacklist (logout)
  if (isTokenRevoked(token)) {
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
