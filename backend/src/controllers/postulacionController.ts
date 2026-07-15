/**
 * CargaYa — Controlador de Postulaciones
 */

import type { Response } from 'express'
import type { AuthenticatedRequest } from '../types'
import * as postulacionService from '../services/postulacionService'
import { ok, created } from '../utils/responseFormatter'

export const postular = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const transportistaId = req.user!.id
  const { carga_id } = req.body as { carga_id: string }

  const postulacion = await postulacionService.postular(carga_id, transportistaId)
  created(res, postulacion, 'Postulación registrada con éxito.')
}

export const cancelar = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const transportistaId = req.user!.id
  const { carga_id } = req.params as { carga_id: string }

  await postulacionService.cancelarPostulacion(carga_id, transportistaId)
  ok(res, null, 'Postulación cancelada con éxito.')
}

export const listMisPostulaciones = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const transportistaId = req.user!.id
  const list = await postulacionService.obtenerMisPostulaciones(transportistaId)
  ok(res, list)
}

export const listPorCarga = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const empresaId = req.user!.id
  const { carga_id } = req.params as { carga_id: string }

  const list = await postulacionService.obtenerPostulacionesPorCarga(carga_id, empresaId)
  ok(res, list)
}

export const aceptar = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const empresaId = req.user!.id
  const { id } = req.params as { id: string }

  await postulacionService.seleccionarTransportista(id, empresaId)
  ok(res, null, 'Transportista seleccionado y carga asignada con éxito.')
}
