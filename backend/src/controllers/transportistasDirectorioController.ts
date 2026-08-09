/**
 * CargaYa — Controlador: Directorio de Transportistas (para empresas)
 */

import type { Response } from 'express'
import type { AuthenticatedRequest } from '../types'
import { findTransportistasDirectorio } from '../models/User'
import { ok } from '../utils/responseFormatter'

// ─── GET /transportistas ────────────────────────────────────────
export const list = async (_req: AuthenticatedRequest, res: Response): Promise<void> => {
  const transportistas = await findTransportistasDirectorio()
  ok(res, transportistas)
}
