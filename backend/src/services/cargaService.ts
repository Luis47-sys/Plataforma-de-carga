/**
 * CargaYa — Servicio de Cargas
 *
 * Lógica de negocio para el módulo de cargas de empresa.
 * Valida reglas de negocio antes de llamar al modelo.
 *
 * Reglas de negocio Sprint 4:
 * - Solo el dueño de la carga puede editarla o cancelarla.
 * - No se puede editar una carga cancelada o completada.
 * - No se puede cancelar una carga ya cancelada o completada.
 */

import { createHttpError } from '../middleware/errorHandler'
import * as CargaModel from '../models/Carga'
import type {
  Carga,
  CargaFilters,
  CreateCargaInput,
  UpdateCargaInput,
  PaginatedCargas,
} from '../models/Carga'

// ─── Estados no editables ─────────────────────────────────────
const LOCKED_ESTADOS: CargaModel.CargaEstado[] = ['cancelada', 'completada']

// ─── Queries ──────────────────────────────────────────────────

export const getCargasByEmpresa = async (
  empresaId: string,
  filters: CargaFilters
): Promise<PaginatedCargas> =>
  CargaModel.findAllByEmpresa(empresaId, filters)

export const getCargaById = async (
  id: string,
  empresaId: string
): Promise<Carga> => {
  const carga = await CargaModel.findByIdAndEmpresa(id, empresaId)
  if (!carga) throw createHttpError(404, 'Carga no encontrada.')
  return carga
}

// ─── Mutations ────────────────────────────────────────────────

export const createCarga = async (
  empresaId: string,
  input: Omit<CreateCargaInput, 'empresa_id'>
): Promise<Carga> => {
  // Validar que la fecha no sea en el pasado.
  // Margen de 1 día: el navegador del usuario y el servidor pueden estar en
  // husos horarios distintos (ej. Perú UTC-5 vs servidor en UTC), por lo que
  // "hoy" puede diferir hasta 24h entre cliente y servidor.
  const fecha = new Date(input.fecha_carga)
  const hoy   = new Date()
  hoy.setHours(0, 0, 0, 0)
  hoy.setDate(hoy.getDate() - 1)

  if (fecha < hoy) {
    throw createHttpError(400, 'La fecha de carga no puede ser en el pasado.')
  }

  return CargaModel.createCarga({ ...input, empresa_id: empresaId })
}

export const updateCarga = async (
  id: string,
  empresaId: string,
  input: UpdateCargaInput
): Promise<Carga> => {
  // Verificar existencia y propiedad
  const existing = await CargaModel.findByIdAndEmpresa(id, empresaId)
  if (!existing) throw createHttpError(404, 'Carga no encontrada.')

  // Verificar que el estado permita edición
  if (LOCKED_ESTADOS.includes(existing.estado)) {
    throw createHttpError(
      422,
      `No se puede editar una carga con estado "${existing.estado}".`
    )
  }

  // Si se intenta cambiar el estado a en_transito o completada → no permitido en Sprint 4
  if (input.estado && ['en_transito', 'completada'].includes(input.estado)) {
    throw createHttpError(
      422,
      'El estado "en_transito" y "completada" se asignan automáticamente en sprints futuros.'
    )
  }

  const updated = await CargaModel.updateCarga(id, empresaId, input)
  if (!updated) throw createHttpError(500, 'Error al actualizar la carga.')
  return updated
}

export const deleteCarga = async (
  id: string,
  empresaId: string
): Promise<Carga> => {
  // Verificar existencia y propiedad
  const existing = await CargaModel.findByIdAndEmpresa(id, empresaId)
  if (!existing) throw createHttpError(404, 'Carga no encontrada.')

  if (LOCKED_ESTADOS.includes(existing.estado)) {
    throw createHttpError(
      422,
      `La carga ya está "${existing.estado}" y no puede cancelarse.`
    )
  }

  const cancelled = await CargaModel.softDeleteCarga(id, empresaId)
  if (!cancelled) throw createHttpError(500, 'Error al cancelar la carga.')
  return cancelled
}
