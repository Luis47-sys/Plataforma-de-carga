/**
 * CargaYa — Servicio de Perfil
 *
 * Permite actualizar los datos del perfil del usuario autenticado.
 * Soporta empresa_profiles y transportista_profiles.
 */
import { query } from '../config/database'
import { createHttpError } from '../middleware/errorHandler'

export interface UpdateTransportistaProfileInput {
  nombre_completo?: string
  telefono?:        string
  ciudad?:          string
  licencia?:        string
}

export interface UpdateEmpresaProfileInput {
  razon_social?: string
  telefono?:     string
  ciudad?:       string
  descripcion?:  string
}

export const updateTransportistaProfile = async (
  userId: string,
  input: UpdateTransportistaProfileInput
) => {
  const fields: string[]  = []
  const params: unknown[] = []
  let idx = 1

  if (input.nombre_completo !== undefined) { fields.push(`nombre_completo = $${idx++}`); params.push(input.nombre_completo) }
  if (input.telefono        !== undefined) { fields.push(`telefono = $${idx++}`);        params.push(input.telefono) }
  if (input.ciudad          !== undefined) { fields.push(`ciudad = $${idx++}`);          params.push(input.ciudad) }
  if (input.licencia        !== undefined) { fields.push(`licencia = $${idx++}`);        params.push(input.licencia) }

  if (fields.length === 0) throw createHttpError(400, 'No se enviaron campos para actualizar.')

  params.push(userId)
  const result = await query(
    `UPDATE transportista_profiles SET ${fields.join(', ')} WHERE user_id = $${idx} RETURNING *`,
    params
  )
  if (!result.rows[0]) throw createHttpError(404, 'Perfil no encontrado.')
  return result.rows[0]
}

export const updateEmpresaProfile = async (
  userId: string,
  input: UpdateEmpresaProfileInput
) => {
  const fields: string[]  = []
  const params: unknown[] = []
  let idx = 1

  if (input.razon_social !== undefined) { fields.push(`razon_social = $${idx++}`); params.push(input.razon_social) }
  if (input.telefono     !== undefined) { fields.push(`telefono = $${idx++}`);     params.push(input.telefono) }
  if (input.ciudad       !== undefined) { fields.push(`ciudad = $${idx++}`);       params.push(input.ciudad) }
  if (input.descripcion  !== undefined) { fields.push(`descripcion = $${idx++}`);  params.push(input.descripcion) }

  if (fields.length === 0) throw createHttpError(400, 'No se enviaron campos para actualizar.')

  params.push(userId)
  const result = await query(
    `UPDATE empresa_profiles SET ${fields.join(', ')} WHERE user_id = $${idx} RETURNING *`,
    params
  )
  if (!result.rows[0]) throw createHttpError(404, 'Perfil no encontrado.')
  return result.rows[0]
}
