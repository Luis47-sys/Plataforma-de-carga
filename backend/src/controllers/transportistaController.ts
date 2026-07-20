/**
 * CargaYa — Controladores: Vehículos, Rutas, Perfil
 */

// ─────────────────────────────────────────────────────────────
// Vehículos
// ─────────────────────────────────────────────────────────────
import type { Response } from 'express'
import type { AuthenticatedRequest } from '../types'
import * as vehiculoService      from '../services/vehiculoService'
import * as rutaRetornoService   from '../services/rutaRetornoService'
import * as perfilService        from '../services/perfilService'
import { getTransportistaDescansoInfo } from '../models/User'
import { ok, created, paginated } from '../utils/responseFormatter'

import type { VehiculoTipo, UpdateVehiculoInput } from '../models/Vehiculo'
import type { RutaEstado, UpdateRutaInput } from '../models/RutaRetorno'
import type { UpdateTransportistaProfileInput, UpdateEmpresaProfileInput } from '../services/perfilService'

// ── Vehículos ─────────────────────────────────────────────────
export const listVehiculos = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const items = await vehiculoService.getVehiculosByTransportista(req.user!.id)
  ok(res, items)
}

export const showVehiculo = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const v = await vehiculoService.getVehiculoById(req.params['id']!, req.user!.id)
  ok(res, v)
}

export const createVehiculo = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const body = req.body as { placa: string; marca: string; modelo: string; anio: number; color?: string; tipo: VehiculoTipo; capacidad_kg: number; is_principal?: boolean }
  const v = await vehiculoService.createVehiculo(req.user!.id, body)
  created(res, v, 'Vehículo registrado exitosamente.')
}

export const updateVehiculo = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const v = await vehiculoService.updateVehiculo(req.params['id']!, req.user!.id, req.body as UpdateVehiculoInput)
  ok(res, v, 'Vehículo actualizado exitosamente.')
}

export const deleteVehiculo = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  await vehiculoService.deleteVehiculo(req.params['id']!, req.user!.id)
  ok(res, null, 'Vehículo eliminado exitosamente.')
}

// ── Rutas de Retorno ──────────────────────────────────────────
export const listRutas = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const result = await rutaRetornoService.getRutasByTransportista(req.user!.id, {
    estado:    req.query['estado']    as RutaEstado | undefined,
    historial: req.query['historial'] === 'true',
    page:      req.query['page']  ? parseInt(req.query['page']  as string, 10) : 1,
    limit:     req.query['limit'] ? parseInt(req.query['limit'] as string, 10) : 10,
  })
  paginated(res, result.data, { page: result.page, limit: result.limit, total: result.total })
}

export const showRuta = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const r = await rutaRetornoService.getRutaById(req.params['id']!, req.user!.id)
  ok(res, r)
}

export const createRuta = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const r = await rutaRetornoService.createRuta(req.user!.id, req.body as Omit<import('../models/RutaRetorno').CreateRutaInput, 'transportista_id'>)
  created(res, r, 'Ruta de retorno publicada exitosamente.')
}

export const updateRuta = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const r = await rutaRetornoService.updateRuta(req.params['id']!, req.user!.id, req.body as UpdateRutaInput)
  ok(res, r, 'Ruta actualizada exitosamente.')
}

export const deleteRuta = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const r = await rutaRetornoService.deleteRuta(req.params['id']!, req.user!.id)
  ok(res, r, 'Ruta cancelada exitosamente.')
}

// ── Perfil ────────────────────────────────────────────────────
export const updatePerfil = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const { id, role } = req.user!

  if (role === 'transportista') {

    const profile = await perfilService.updateTransportistaProfile(id, req.body as UpdateTransportistaProfileInput)
    ok(res, profile, 'Perfil actualizado exitosamente.')
  } else if (role === 'empresa') {
    const profile = await perfilService.updateEmpresaProfile(id, req.body as UpdateEmpresaProfileInput)
    ok(res, profile, 'Perfil actualizado exitosamente.')
  } else {
    ok(res, null, 'Los administradores no tienen perfil editable.')
  }
}


export const getDescansoInfo = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const info = await getTransportistaDescansoInfo(req.user!.id)
  ok(res, info)
}


