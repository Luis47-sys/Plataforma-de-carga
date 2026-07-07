/**
 * CargaYa — Modelo Carga
 *
 * DAO para todas las operaciones de la tabla `cargas`.
 * Todas las queries filtran por empresa_id para garantizar
 * que una empresa solo acceda a sus propias cargas.
 *
 * Patrón: Repository / DAO
 * Capa: models ← services ← controllers ← routes
 */

import { query } from '../config/database'

// ─── Tipos de dominio ─────────────────────────────────────────

export type CargaEstado =
  | 'pendiente'
  | 'activa'
  | 'en_transito'
  | 'completada'
  | 'cancelada'

export interface Carga {
  id:             string
  empresa_id:     string
  origen:         string
  destino:        string
  peso:           number
  tipo_mercancia: string
  precio:         number
  fecha_carga:    string   // ISO date string 'YYYY-MM-DD'
  descripcion:    string | null
  estado:         CargaEstado
  created_at:     Date
  updated_at:     Date
}

export interface CreateCargaInput {
  empresa_id:     string
  origen:         string
  destino:        string
  peso:           number
  tipo_mercancia: string
  precio:         number
  fecha_carga:    string
  descripcion?:   string
  estado?:        CargaEstado
}

export interface UpdateCargaInput {
  origen?:         string
  destino?:        string
  peso?:           number
  tipo_mercancia?: string
  precio?:         number
  fecha_carga?:    string
  descripcion?:    string
  estado?:         CargaEstado
}

export interface CargaFilters {
  estado?:  CargaEstado
  page?:    number
  limit?:   number
}

export interface PaginatedCargas {
  data:        Carga[]
  total:       number
  page:        number
  limit:       number
  totalPages:  number
}

// ─── Queries ──────────────────────────────────────────────────

/**
 * Lista cargas de una empresa con paginación y filtro opcional por estado.
 */
export const findAllByEmpresa = async (
  empresaId: string,
  filters: CargaFilters = {}
): Promise<PaginatedCargas> => {
  const page  = Math.max(1, filters.page  ?? 1)
  const limit = Math.min(50, filters.limit ?? 10)
  const offset = (page - 1) * limit

  // Build WHERE clause dinámicamente
  const conditions: string[] = ['c.empresa_id = $1']
  const params: unknown[]    = [empresaId]
  let paramIdx = 2

  if (filters.estado) {
    conditions.push(`c.estado = $${paramIdx}`)
    params.push(filters.estado)
    paramIdx++
  }

  const where = conditions.join(' AND ')

  // Total count (sin paginación)
  const countResult = await query<{ count: string }>(
    `SELECT COUNT(*) AS count FROM cargas c WHERE ${where}`,
    params
  )
  const total = parseInt(countResult.rows[0]?.count ?? '0', 10)

  // Data con paginación
  const dataResult = await query<Carga>(
    `SELECT c.*
     FROM cargas c
     WHERE ${where}
     ORDER BY c.created_at DESC
     LIMIT $${paramIdx} OFFSET $${paramIdx + 1}`,
    [...params, limit, offset]
  )

  return {
    data:       dataResult.rows,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  }
}

/**
 * Busca una carga por ID garantizando que pertenezca a la empresa.
 * Retorna null si no existe o no pertenece a la empresa.
 */
export const findByIdAndEmpresa = async (
  id: string,
  empresaId: string
): Promise<Carga | null> => {
  const result = await query<Carga>(
    'SELECT * FROM cargas WHERE id = $1 AND empresa_id = $2',
    [id, empresaId]
  )
  return result.rows[0] ?? null
}

/**
 * Busca una carga solo por ID (uso interno / admin).
 */
export const findById = async (id: string): Promise<Carga | null> => {
  const result = await query<Carga>(
    'SELECT * FROM cargas WHERE id = $1',
    [id]
  )
  return result.rows[0] ?? null
}

/**
 * Crea una nueva carga.
 */
export const createCarga = async (input: CreateCargaInput): Promise<Carga> => {
  const result = await query<Carga>(
    `INSERT INTO cargas
       (empresa_id, origen, destino, peso, tipo_mercancia, precio, fecha_carga, descripcion, estado)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING *`,
    [
      input.empresa_id,
      input.origen,
      input.destino,
      input.peso,
      input.tipo_mercancia,
      input.precio,
      input.fecha_carga,
      input.descripcion ?? null,
      input.estado      ?? 'pendiente',
    ]
  )
  return result.rows[0]
}

/**
 * Actualiza una carga. Solo actualiza campos presentes en el input.
 * Verifica que pertenezca a la empresa.
 */
export const updateCarga = async (
  id: string,
  empresaId: string,
  input: UpdateCargaInput
): Promise<Carga | null> => {
  const fields: string[]  = []
  const params: unknown[] = []
  let idx = 1

  if (input.origen         !== undefined) { fields.push(`origen = $${idx++}`);         params.push(input.origen) }
  if (input.destino        !== undefined) { fields.push(`destino = $${idx++}`);        params.push(input.destino) }
  if (input.peso           !== undefined) { fields.push(`peso = $${idx++}`);           params.push(input.peso) }
  if (input.tipo_mercancia !== undefined) { fields.push(`tipo_mercancia = $${idx++}`); params.push(input.tipo_mercancia) }
  if (input.precio         !== undefined) { fields.push(`precio = $${idx++}`);         params.push(input.precio) }
  if (input.fecha_carga    !== undefined) { fields.push(`fecha_carga = $${idx++}`);    params.push(input.fecha_carga) }
  if (input.descripcion    !== undefined) { fields.push(`descripcion = $${idx++}`);    params.push(input.descripcion) }
  if (input.estado         !== undefined) { fields.push(`estado = $${idx++}`);         params.push(input.estado) }

  if (fields.length === 0) return findByIdAndEmpresa(id, empresaId)

  params.push(id, empresaId)

  const result = await query<Carga>(
    `UPDATE cargas
     SET ${fields.join(', ')}
     WHERE id = $${idx} AND empresa_id = $${idx + 1}
     RETURNING *`,
    params
  )
  return result.rows[0] ?? null
}

/**
 * Soft-delete: cambia el estado de la carga a 'cancelada'.
 * Nunca elimina el registro para preservar el historial.
 */
export const softDeleteCarga = async (
  id: string,
  empresaId: string
): Promise<Carga | null> => {
  const result = await query<Carga>(
    `UPDATE cargas
     SET estado = 'cancelada'
     WHERE id = $1 AND empresa_id = $2
       AND estado NOT IN ('cancelada', 'completada')
     RETURNING *`,
    [id, empresaId]
  )
  return result.rows[0] ?? null
}

/**
 * Cuenta cargas activas de una empresa (para el dashboard KPI).
 */
export const countByEmpresaAndEstado = async (
  empresaId: string,
  estado: CargaEstado
): Promise<number> => {
  const result = await query<{ count: string }>(
    'SELECT COUNT(*) AS count FROM cargas WHERE empresa_id = $1 AND estado = $2',
    [empresaId, estado]
  )
  return parseInt(result.rows[0]?.count ?? '0', 10)
}
