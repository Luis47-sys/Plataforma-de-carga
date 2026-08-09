/**
 * CargaYa — Controlador de Notificaciones
 */

import type { Response } from 'express'
import type { AuthenticatedRequest } from '../types'
import * as notificacionService from '../services/notificacionService'
import { ok } from '../utils/responseFormatter'

// ─── GET /notificaciones ───────────────────────────────────────
export const list = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const { id, role } = req.user!
  const result = await notificacionService.getNotificaciones(id, role)
  ok(res, result)
}
