/**
 * CargaYa — Controlador del Marketplace
 *
 * Maneja las peticiones HTTP para explorar y buscar cargas activas.
 *
 * Endpoints:
 *   GET    /api/v1/marketplace     → listMarketplace()
 */

import type { Response } from 'express'
import type { AuthenticatedRequest } from '../types'
import { findMarketplace } from '../models/Carga'
import { paginated } from '../utils/responseFormatter'

export const listMarketplace = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const filters = {
    origen:         req.query['origen']         as string | undefined,
    destino:        req.query['destino']        as string | undefined,
    fecha_carga:    req.query['fecha_carga']    as string | undefined,
    peso_max:       req.query['peso_max']       ? parseFloat(req.query['peso_max'] as string)       : undefined,
    tipo_mercancia: req.query['tipo_mercancia'] as string | undefined,
    precio_min:     req.query['precio_min']     ? parseFloat(req.query['precio_min'] as string)     : undefined,
    page:           req.query['page']           ? parseInt(req.query['page'] as string, 10)           : 1,
    limit:          req.query['limit']          ? parseInt(req.query['limit'] as string, 10)          : 10,
  }

  const result = await findMarketplace(filters)

  paginated(res, result.data, {
    page:  result.page,
    limit: result.limit,
    total: result.total,
  })
}
