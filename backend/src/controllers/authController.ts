/**
 * CargaYa — Controlador de Autenticación
 *
 * Maneja las requests HTTP de auth y delega la lógica al authService.
 * No contiene lógica de negocio — solo orquesta request → service → response.
 *
 * Endpoints:
 *   POST /api/v1/auth/register   → register()
 *   POST /api/v1/auth/login      → login()
 *   POST /api/v1/auth/logout     → logout()
 *   GET  /api/v1/auth/me         → me()     [requiere authenticate]
 *   POST /api/v1/auth/refresh    → refresh() [requiere refresh token]
 */

import type { Request, Response } from 'express'
import type { AuthenticatedRequest } from '../types'
import * as authService from '../services/authService'
import { ok, created, unauthorized } from '../utils/responseFormatter'

// ─── POST /auth/register ──────────────────────────────────────
export const register = async (req: Request, res: Response): Promise<void> => {
  const result = await authService.register(req.body as authService.RegisterInput)

  created(res, {
    user:   result.user,
    tokens: result.tokens,
  }, '¡Cuenta creada exitosamente! Bienvenido a CargaYa.')
}

// ─── POST /auth/login ─────────────────────────────────────────
export const login = async (req: Request, res: Response): Promise<void> => {
  const { email, password } = req.body as { email: string; password: string }

  const result = await authService.login({ email, password })

  ok(res, {
    user:   result.user,
    tokens: result.tokens,
  }, `Bienvenido de nuevo, ${result.user.email}`)
}

// ─── POST /auth/logout ────────────────────────────────────────
export const logout = (req: Request, res: Response): void => {
  const authHeader = req.headers.authorization
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1]
    if (token) {
      authService.revokeToken(token)
    }
  }
  ok(res, null, 'Sesión cerrada exitosamente.')
}


// ─── GET /auth/me ─────────────────────────────────────────────
export const me = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  if (!req.user) {
    unauthorized(res, 'No autenticado.')
    return
  }

  const user = await authService.getMe(req.user.id)
  ok(res, user)
}

// ─── POST /auth/refresh ───────────────────────────────────────
export const refresh = async (req: Request, res: Response): Promise<void> => {
  const { refreshToken } = req.body as { refreshToken: string }

  if (!refreshToken) {
    unauthorized(res, 'Refresh token requerido.')
    return
  }

  const tokens = await authService.refreshAccessToken(refreshToken)
  ok(res, tokens, 'Token renovado exitosamente.')
}
