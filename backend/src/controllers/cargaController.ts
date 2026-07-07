/**
 * CargaYa — Controlador de Cargas
 *
 * Maneja las requests HTTP y delega al cargaService.
 * Solo extrae datos del request y formatea la respuesta.
 *
 * Endpoints:
 *   GET    /api/v1/cargas          → list()
 *   POST   /api/v1/cargas          → create()
 *   GET    /api/v1/cargas/:id      → show()
 *   PUT    /api/v1/cargas/:id      → update()
 *   DELETE /api/v1/cargas/:id      → remove()
 */

import type { Response } from 'express'
import type { AuthenticatedRequest } from '../types'
import * as cargaService from '../services/cargaService'
import { ok, created, paginated } from '../utils/responseFormatter'
import type { CargaEstado, UpdateCargaInput } from '../models/Carga'

// ─── GET /cargas ──────────────────────────────────────────────
export const list = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const empresaId = req.user!.id

  const result = await cargaService.getCargasByEmpresa(empresaId, {
    estado: req.query['estado'] as CargaEstado | undefined,
    page:   req.query['page']  ? parseInt(req.query['page'] as string, 10)  : 1,
    limit:  req.query['limit'] ? parseInt(req.query['limit'] as string, 10) : 10,
  })

  paginated(res, result.data, {
    page:  result.page,
    limit: result.limit,
    total: result.total,
  })
}

// ─── POST /cargas ─────────────────────────────────────────────
export const create = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const empresaId = req.user!.id
  const body = req.body as {
    origen:         string
    destino:        string
    peso:           number
    tipo_mercancia: string
    precio:         number
    fecha_carga:    string
    descripcion?:   string
    estado?:        CargaEstado
  }

  const carga = await cargaService.createCarga(empresaId, body)
  created(res, carga, 'Carga creada exitosamente.')
}

// ─── GET /cargas/:id ──────────────────────────────────────────
export const show = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const carga = await cargaService.getCargaById(req.params['id']!, req.user!.id)
  ok(res, carga)
}

// ─── PUT /cargas/:id ──────────────────────────────────────────
export const update = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const input = req.body as UpdateCargaInput
  const carga = await cargaService.updateCarga(req.params['id']!, req.user!.id, input)
  ok(res, carga, 'Carga actualizada exitosamente.')
}

// ─── DELETE /cargas/:id ───────────────────────────────────────
export const remove = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const carga = await cargaService.deleteCarga(req.params['id']!, req.user!.id)
  ok(res, carga, 'Carga cancelada exitosamente.')
}
