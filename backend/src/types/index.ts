/**
 * CargaYa — Tipos base del backend
 *
 * Define las interfaces y tipos TypeScript para:
 * - Formato estándar de respuestas API
 * - Tipos de error HTTP
 * - Extensiones de Express Request/Response
 *
 * Los tipos de dominio (User, Carga, etc.) se definen
 * en sus carpetas respectivas (models/) en sprints posteriores.
 */

import type { Request, Response } from 'express'

// ─── API Response format ──────────────────────────────────────
export interface ApiResponse<T = unknown> {
  success: boolean
  data?: T
  message?: string
  errors?: Record<string, string[]>
  meta?: {
    page?: number
    limit?: number
    total?: number
    totalPages?: number
  }
}

// ─── HTTP Error ───────────────────────────────────────────────
export interface HttpError extends Error {
  status: number
  errors?: Record<string, string[]>
}

// ─── Extended Express types ───────────────────────────────────
// Se expandirán en Sprint 2 cuando se agregue autenticación
export interface AuthenticatedRequest extends Request {
  user?: {
    id: string
    email: string
    role: UserRole
  }
}

// ─── Roles de usuario (anticipado para Sprint 2) ──────────────
export type UserRole = 'empresa' | 'transportista' | 'admin'

// ─── Express handler types ────────────────────────────────────
export type AsyncHandler = (
  req: Request,
  res: Response,
  next: (error?: unknown) => void
) => Promise<void>
