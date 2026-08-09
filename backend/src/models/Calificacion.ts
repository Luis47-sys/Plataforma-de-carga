/**
 * CargaYa — Modelo Calificacion
 *
 * DAO para la tabla `calificaciones`. La empresa califica (1-5) al
 * transportista al completar un viaje. Una calificación por viaje.
 */

import { query } from '../config/database'

export interface Calificacion {
  id:               string
  viaje_id:         string
  empresa_id:       string
  transportista_id: string
  puntuacion:       number
  comentario:       string | null
  created_at:       Date
}

export interface CalificacionConDetalle extends Calificacion {
  empresa_nombre: string
  origen:         string
  destino:        string
}

export const create = async (
  viajeId: string,
  empresaId: string,
  transportistaId: string,
  puntuacion: number,
  comentario?: string
): Promise<Calificacion> => {
  const result = await query<Calificacion>(
    `INSERT INTO calificaciones (viaje_id, empresa_id, transportista_id, puntuacion, comentario)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [viajeId, empresaId, transportistaId, puntuacion, comentario ?? null]
  )
  return result.rows[0]!
}

export const findByViaje = async (viajeId: string): Promise<Calificacion | null> => {
  const result = await query<Calificacion>(
    'SELECT * FROM calificaciones WHERE viaje_id = $1',
    [viajeId]
  )
  return result.rows[0] ?? null
}

export const findByTransportista = async (transportistaId: string): Promise<CalificacionConDetalle[]> => {
  const result = await query<CalificacionConDetalle>(
    `SELECT c.*, ep.razon_social AS empresa_nombre, cg.origen, cg.destino
     FROM calificaciones c
     JOIN empresa_profiles ep ON c.empresa_id = ep.user_id
     JOIN viajes v ON c.viaje_id = v.id
     JOIN cargas cg ON v.carga_id = cg.id
     WHERE c.transportista_id = $1
     ORDER BY c.created_at DESC`,
    [transportistaId]
  )
  return result.rows
}

export interface ResumenCalificacion {
  promedio: number
  total:    number
}

export const getResumenByTransportista = async (transportistaId: string): Promise<ResumenCalificacion> => {
  const result = await query<{ promedio: string | null; total: string }>(
    `SELECT AVG(puntuacion)::numeric(10,2) AS promedio, COUNT(*)::int AS total
     FROM calificaciones
     WHERE transportista_id = $1`,
    [transportistaId]
  )
  const row = result.rows[0]
  return {
    promedio: row?.promedio ? parseFloat(row.promedio) : 0,
    total:    parseInt(row?.total ?? '0', 10),
  }
}

/** Resumen de calificación para múltiples transportistas a la vez (directorio). */
export const getResumenByTransportistas = async (
  transportistaIds: string[]
): Promise<Record<string, ResumenCalificacion>> => {
  if (transportistaIds.length === 0) return {}
  const result = await query<{ transportista_id: string; promedio: string; total: string }>(
    `SELECT transportista_id, AVG(puntuacion)::numeric(10,2) AS promedio, COUNT(*)::int AS total
     FROM calificaciones
     WHERE transportista_id = ANY($1::uuid[])
     GROUP BY transportista_id`,
    [transportistaIds]
  )
  const map: Record<string, ResumenCalificacion> = {}
  for (const row of result.rows) {
    map[row.transportista_id] = { promedio: parseFloat(row.promedio), total: parseInt(row.total, 10) }
  }
  return map
}
