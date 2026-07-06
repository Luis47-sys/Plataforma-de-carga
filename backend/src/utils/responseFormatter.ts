/**
 * CargaYa — Formateador de respuestas HTTP
 *
 * Asegura que TODAS las respuestas de la API tengan el mismo
 * formato JSON, independientemente del controlador que las genere.
 *
 * Formato estándar:
 * {
 *   "success": true | false,
 *   "data": <payload>,
 *   "message": "Descripción opcional",
 *   "meta": { "page": 1, "total": 100 }   // solo en listas paginadas
 * }
 */

import type { Response } from 'express'
import type { ApiResponse } from '../types'

// ─── Success responses ────────────────────────────────────────

/** 200 OK */
export const ok = <T>(res: Response, data: T, message?: string): Response =>
  res.status(200).json({ success: true, data, message } satisfies ApiResponse<T>)

/** 201 Created */
export const created = <T>(res: Response, data: T, message?: string): Response =>
  res.status(201).json({ success: true, data, message } satisfies ApiResponse<T>)

/** 204 No Content */
export const noContent = (res: Response): Response =>
  res.status(204).send()

/** Respuesta paginada */
export const paginated = <T>(
  res: Response,
  data: T[],
  meta: { page: number; limit: number; total: number }
): Response =>
  res.status(200).json({
    success: true,
    data,
    meta: {
      ...meta,
      totalPages: Math.ceil(meta.total / meta.limit),
    },
  } satisfies ApiResponse<T[]>)

// ─── Error responses ──────────────────────────────────────────

/** 400 Bad Request */
export const badRequest = (
  res: Response,
  message: string,
  errors?: Record<string, string[]>
): Response =>
  res.status(400).json({ success: false, message, errors } satisfies ApiResponse)

/** 401 Unauthorized */
export const unauthorized = (res: Response, message = 'No autorizado'): Response =>
  res.status(401).json({ success: false, message } satisfies ApiResponse)

/** 403 Forbidden */
export const forbidden = (res: Response, message = 'Acceso denegado'): Response =>
  res.status(403).json({ success: false, message } satisfies ApiResponse)

/** 404 Not Found */
export const notFound = (res: Response, message = 'Recurso no encontrado'): Response =>
  res.status(404).json({ success: false, message } satisfies ApiResponse)

/** 409 Conflict */
export const conflict = (res: Response, message: string): Response =>
  res.status(409).json({ success: false, message } satisfies ApiResponse)

/** 500 Internal Server Error */
export const internalError = (res: Response, message = 'Error interno del servidor'): Response =>
  res.status(500).json({ success: false, message } satisfies ApiResponse)
