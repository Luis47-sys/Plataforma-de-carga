/**
 * CargaYa — Modelo RutaRetorno
 *
 * DAO para la tabla `rutas_retorno`.
 * Rutas de regreso publicadas por transportistas.
 */

import { query } from '../config/database'

// ─── Tipos ────────────────────────────────────────────────────
export type RutaEstado = 'disponible' | 'completado' | 'cancelado'

export interface RutaRetorno {
  id:                     string
  transportista_id:       string
  vehiculo_id:            string | null
  origen:                 string
  destino:                string
  fecha_salida:           string
  fecha_llegada_est:      string | null
  capacidad_disponible_kg: number
  precio_por_kg:          number
  descripcion:            string | null
  estado:                 RutaEstado
  created_at:             Date
  updated_at:             Date
}

export interface CreateRutaInput {
  transportista_id:        string
  vehiculo_id?:            string
  origen:                  string
  destino:                 string
  fecha_salida:            string
  fecha_llegada_est?:      string
  capacidad_disponible_kg: number
  precio_por_kg:           number
  descripcion?:            string
}

export interface UpdateRutaInput {
  vehiculo_id?:            string | null
  origen?:                 string
  destino?:                string
  fecha_salida?:           string
  fecha_llegada_est?:      string | null
  capacidad_disponible_kg?: number
  precio_por_kg?:          number
  descripcion?:            string
  estado?:                 RutaEstado
}

export interface RutaFilters {
  estado?:  RutaEstado
  page?:    number
  limit?:   number
  historial?: boolean   // true → solo completado y cancelado
}

export interface PaginatedRutas {
  data:       RutaRetorno[]
  total:      number
  page:       number
  limit:      number
  totalPages: number
}

// ─── Queries ──────────────────────────────────────────────────

export const findAllByTransportista = async (
  transportistaId: string,
  filters: RutaFilters = {}
): Promise<PaginatedRutas> => {
  const page   = Math.max(1, filters.page  ?? 1)
  const limit  = Math.min(50, filters.limit ?? 10)
  const offset = (page - 1) * limit

  const conditions: string[] = ['r.transportista_id = $1']
  const params: unknown[]    = [transportistaId]
  let pidx = 2

  if (filters.historial) {
    conditions.push(`r.estado IN ('completado', 'cancelado')`)
  } else if (filters.estado) {
    conditions.push(`r.estado = $${pidx}`)
    params.push(filters.estado)
    pidx++
  } else {
    // Lista activa: solo disponibles por defecto
    conditions.push(`r.estado = 'disponible'`)
  }

  const where = conditions.join(' AND ')

  const countRes = await query<{ count: string }>(
    `SELECT COUNT(*) AS count FROM rutas_retorno r WHERE ${where}`,
    params
  )
  const total = parseInt(countRes.rows[0]?.count ?? '0', 10)

  const dataRes = await query<RutaRetorno>(
    `SELECT r.*
     FROM rutas_retorno r
     WHERE ${where}
     ORDER BY r.created_at DESC
     LIMIT $${pidx} OFFSET $${pidx + 1}`,
    [...params, limit, offset]
  )

  return { data: dataRes.rows, total, page, limit, totalPages: Math.ceil(total / limit) }
}

export const findByIdAndTransportista = async (
  id: string,
  transportistaId: string
): Promise<RutaRetorno | null> => {
  const result = await query<RutaRetorno>(
    'SELECT * FROM rutas_retorno WHERE id = $1 AND transportista_id = $2',
    [id, transportistaId]
  )
  return result.rows[0] ?? null
}

export const createRuta = async (input: CreateRutaInput): Promise<RutaRetorno> => {
  const result = await query<RutaRetorno>(
    `INSERT INTO rutas_retorno
       (transportista_id, vehiculo_id, origen, destino, fecha_salida, fecha_llegada_est,
        capacidad_disponible_kg, precio_por_kg, descripcion)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
     RETURNING *`,
    [
      input.transportista_id,
      input.vehiculo_id      ?? null,
      input.origen,
      input.destino,
      input.fecha_salida,
      input.fecha_llegada_est ?? null,
      input.capacidad_disponible_kg,
      input.precio_por_kg,
      input.descripcion ?? null,
    ]
  )
  return result.rows[0]
}

export const updateRuta = async (
  id: string,
  transportistaId: string,
  input: UpdateRutaInput
): Promise<RutaRetorno | null> => {
  const fields: string[]  = []
  const params: unknown[] = []
  let idx = 1

  const add = (col: string, val: unknown) => { fields.push(`${col} = $${idx++}`); params.push(val) }

  if ('vehiculo_id'            in input) add('vehiculo_id',             input.vehiculo_id)
  if (input.origen             !== undefined) add('origen',              input.origen)
  if (input.destino            !== undefined) add('destino',             input.destino)
  if (input.fecha_salida       !== undefined) add('fecha_salida',        input.fecha_salida)
  if ('fecha_llegada_est'      in input) add('fecha_llegada_est',        input.fecha_llegada_est)
  if (input.capacidad_disponible_kg !== undefined) add('capacidad_disponible_kg', input.capacidad_disponible_kg)
  if (input.precio_por_kg      !== undefined) add('precio_por_kg',       input.precio_por_kg)
  if ('descripcion'            in input) add('descripcion',              input.descripcion)
  if (input.estado             !== undefined) add('estado',              input.estado)

  if (fields.length === 0) return findByIdAndTransportista(id, transportistaId)

  params.push(id, transportistaId)
  const result = await query<RutaRetorno>(
    `UPDATE rutas_retorno SET ${fields.join(', ')}
     WHERE id = $${idx} AND transportista_id = $${idx + 1}
     RETURNING *`,
    params
  )
  return result.rows[0] ?? null
}

export const softDeleteRuta = async (
  id: string,
  transportistaId: string
): Promise<RutaRetorno | null> => {
  const result = await query<RutaRetorno>(
    `UPDATE rutas_retorno SET estado = 'cancelado'
     WHERE id = $1 AND transportista_id = $2 AND estado = 'disponible'
     RETURNING *`,
    [id, transportistaId]
  )
  return result.rows[0] ?? null
}

export const countByTransportistaAndEstado = async (
  transportistaId: string,
  estado: RutaEstado
): Promise<number> => {
  const result = await query<{ count: string }>(
    'SELECT COUNT(*) AS count FROM rutas_retorno WHERE transportista_id = $1 AND estado = $2',
    [transportistaId, estado]
  )
  return parseInt(result.rows[0]?.count ?? '0', 10)
}
