/**
 * CargaYa — Modelo Vehiculo
 *
 * DAO para la tabla `vehiculos`.
 * Un transportista puede tener varios vehículos.
 * Solo uno puede ser is_principal = TRUE.
 */

import { query } from '../config/database'

// ─── Tipos ────────────────────────────────────────────────────
export type VehiculoTipo = 'camion' | 'camioneta' | 'trailer' | 'furgon' | 'moto' | 'otro'

export interface Vehiculo {
  id:               string
  transportista_id: string
  placa:            string
  marca:            string
  modelo:           string
  anio:             number
  color:            string | null
  tipo:             VehiculoTipo
  capacidad_kg:     number
  is_principal:     boolean
  created_at:       Date
  updated_at:       Date
}

export interface CreateVehiculoInput {
  transportista_id: string
  placa:            string
  marca:            string
  modelo:           string
  anio:             number
  color?:           string
  tipo:             VehiculoTipo
  capacidad_kg:     number
  is_principal?:    boolean
}

export interface UpdateVehiculoInput {
  marca?:        string
  modelo?:       string
  anio?:         number
  color?:        string
  tipo?:         VehiculoTipo
  capacidad_kg?: number
  is_principal?: boolean
}

// ─── Queries ──────────────────────────────────────────────────

export const findAllByTransportista = async (transportistaId: string): Promise<Vehiculo[]> => {
  const result = await query<Vehiculo>(
    'SELECT * FROM vehiculos WHERE transportista_id = $1 ORDER BY is_principal DESC, created_at DESC',
    [transportistaId]
  )
  return result.rows
}

export const findByIdAndTransportista = async (
  id: string,
  transportistaId: string
): Promise<Vehiculo | null> => {
  const result = await query<Vehiculo>(
    'SELECT * FROM vehiculos WHERE id = $1 AND transportista_id = $2',
    [id, transportistaId]
  )
  return result.rows[0] ?? null
}

export const findPrincipalByTransportista = async (
  transportistaId: string
): Promise<Vehiculo | null> => {
  const result = await query<Vehiculo>(
    'SELECT * FROM vehiculos WHERE transportista_id = $1 AND is_principal = TRUE LIMIT 1',
    [transportistaId]
  )
  return result.rows[0] ?? null
}

export const createVehiculo = async (input: CreateVehiculoInput): Promise<Vehiculo> => {
  // Si es principal, desactivar el anterior
  if (input.is_principal !== false) {
    await query(
      'UPDATE vehiculos SET is_principal = FALSE WHERE transportista_id = $1',
      [input.transportista_id]
    )
  }

  const result = await query<Vehiculo>(
    `INSERT INTO vehiculos
       (transportista_id, placa, marca, modelo, anio, color, tipo, capacidad_kg, is_principal)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING *`,
    [
      input.transportista_id,
      input.placa.toUpperCase(),
      input.marca,
      input.modelo,
      input.anio,
      input.color ?? null,
      input.tipo,
      input.capacidad_kg,
      input.is_principal ?? true,
    ]
  )
  return result.rows[0]
}

export const updateVehiculo = async (
  id: string,
  transportistaId: string,
  input: UpdateVehiculoInput
): Promise<Vehiculo | null> => {
  const fields: string[]  = []
  const params: unknown[] = []
  let idx = 1

  if (input.marca        !== undefined) { fields.push(`marca = $${idx++}`);        params.push(input.marca) }
  if (input.modelo       !== undefined) { fields.push(`modelo = $${idx++}`);       params.push(input.modelo) }
  if (input.anio         !== undefined) { fields.push(`anio = $${idx++}`);         params.push(input.anio) }
  if (input.color        !== undefined) { fields.push(`color = $${idx++}`);        params.push(input.color) }
  if (input.tipo         !== undefined) { fields.push(`tipo = $${idx++}`);         params.push(input.tipo) }
  if (input.capacidad_kg !== undefined) { fields.push(`capacidad_kg = $${idx++}`); params.push(input.capacidad_kg) }
  if (input.is_principal !== undefined) { fields.push(`is_principal = $${idx++}`); params.push(input.is_principal) }

  if (fields.length === 0) return findByIdAndTransportista(id, transportistaId)

  // Si se marca como principal, desactivar los otros
  if (input.is_principal === true) {
    await query(
      'UPDATE vehiculos SET is_principal = FALSE WHERE transportista_id = $1 AND id <> $2',
      [transportistaId, id]
    )
  }

  params.push(id, transportistaId)
  const result = await query<Vehiculo>(
    `UPDATE vehiculos SET ${fields.join(', ')} WHERE id = $${idx} AND transportista_id = $${idx + 1} RETURNING *`,
    params
  )
  return result.rows[0] ?? null
}

export const deleteVehiculo = async (id: string, transportistaId: string): Promise<boolean> => {
  const result = await query(
    'DELETE FROM vehiculos WHERE id = $1 AND transportista_id = $2',
    [id, transportistaId]
  )
  return (result.rowCount ?? 0) > 0
}
