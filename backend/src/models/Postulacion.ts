/**
 * CargaYa — Modelo Postulacion
 *
 * DAO para la tabla `postulaciones`.
 */

import { query, pool } from '../config/database'


export type PostulacionEstado = 'pendiente' | 'aceptada' | 'rechazada'

export interface Postulacion {
  id:               string
  carga_id:         string
  transportista_id: string
  estado:           PostulacionEstado
  created_at:       Date
  updated_at:       Date
}

export interface PostulacionConTransportista extends Postulacion {
  nombre_completo:      string
  dni:                  string
  telefono:             string | null
  ciudad:               string | null
  licencia:             string | null
  email:                string
  transportista_estado?: string
  descanso_fin_at?:     Date | string | null
  is_descansando?:      boolean
}


export interface PostulacionConCarga extends Postulacion {
  origen:         string
  destino:        string
  peso:           number
  tipo_mercancia: string
  precio:         number
  fecha_carga:    string
  carga_estado:   string
  empresa_nombre: string
}

// ─── Queries ──────────────────────────────────────────────────

/**
 * Crea una nueva postulación.
 */
export const createPostulacion = async (
  cargaId: string,
  transportistaId: string
): Promise<Postulacion> => {
  const result = await query<Postulacion>(
    `INSERT INTO postulaciones (carga_id, transportista_id)
     VALUES ($1, $2)
     RETURNING *`,
    [cargaId, transportistaId]
  )
  return result.rows[0]!
}

/**
 * Elimina/cancela una postulación.
 */
export const deletePostulacion = async (
  cargaId: string,
  transportistaId: string
): Promise<boolean> => {
  const result = await query(
    `DELETE FROM postulaciones 
     WHERE carga_id = $1 AND transportista_id = $2 AND estado = 'pendiente'`,
    [cargaId, transportistaId]
  )
  return (result.rowCount ?? 0) > 0
}



/**
 * Busca postulaciones de una carga específica (para la empresa dueña).
 */
export const findByCarga = async (
  cargaId: string,
  empresaId: string
): Promise<PostulacionConTransportista[]> => {
  const result = await query<PostulacionConTransportista>(
    `SELECT p.*, tp.nombre_completo, tp.dni, tp.telefono, tp.ciudad, tp.licencia, u.email,
            tp.estado AS transportista_estado, tp.descanso_fin_at,
            CASE WHEN tp.estado = 'descansando' AND (tp.descanso_fin_at IS NULL OR NOW() < tp.descanso_fin_at) THEN TRUE ELSE FALSE END AS is_descansando
     FROM postulaciones p
     JOIN cargas c ON p.carga_id = c.id
     JOIN users u ON p.transportista_id = u.id
     JOIN transportista_profiles tp ON u.id = tp.user_id
     WHERE p.carga_id = $1 AND c.empresa_id = $2
     ORDER BY p.created_at DESC`,
    [cargaId, empresaId]
  )
  return result.rows
}


/**
 * Busca las postulaciones pendientes de todas las cargas de una empresa
 * (usado para el centro de notificaciones: nuevas postulaciones por revisar).
 */
export const findPendientesByEmpresa = async (
  empresaId: string
): Promise<(PostulacionConTransportista & { origen: string; destino: string })[]> => {
  const result = await query<PostulacionConTransportista & { origen: string; destino: string }>(
    `SELECT p.*, tp.nombre_completo, tp.dni, tp.telefono, tp.ciudad, tp.licencia, u.email,
            c.origen, c.destino
     FROM postulaciones p
     JOIN cargas c ON p.carga_id = c.id
     JOIN users u ON p.transportista_id = u.id
     JOIN transportista_profiles tp ON u.id = tp.user_id
     WHERE c.empresa_id = $1 AND p.estado = 'pendiente'
     ORDER BY p.created_at DESC
     LIMIT 20`,
    [empresaId]
  )
  return result.rows
}

/**
 * Cuenta las postulaciones pendientes de todas las cargas de una empresa.
 */
export const countPendientesByEmpresa = async (empresaId: string): Promise<number> => {
  const result = await query<{ count: string }>(
    `SELECT COUNT(*)::int AS count
     FROM postulaciones p
     JOIN cargas c ON p.carga_id = c.id
     WHERE c.empresa_id = $1 AND p.estado = 'pendiente'`,
    [empresaId]
  )
  return parseInt(result.rows[0]?.count ?? '0', 10)
}

/**
 * Busca postulaciones hechas por un transportista.
 */
export const findByTransportista = async (
  transportistaId: string
): Promise<PostulacionConCarga[]> => {
  const result = await query<PostulacionConCarga>(
    `SELECT p.*, c.origen, c.destino, c.peso, c.tipo_mercancia, c.precio, c.fecha_carga, c.estado as carga_estado, ep.razon_social as empresa_nombre
     FROM postulaciones p
     JOIN cargas c ON p.carga_id = c.id
     JOIN users u ON c.empresa_id = u.id
     JOIN empresa_profiles ep ON u.id = ep.user_id
     WHERE p.transportista_id = $1
     ORDER BY p.created_at DESC`,
    [transportistaId]
  )
  return result.rows
}

/**
 * Busca una postulación específica por ID.
 */
export const findById = async (id: string): Promise<Postulacion | null> => {
  const result = await query<Postulacion>(
    'SELECT * FROM postulaciones WHERE id = $1',
    [id]
  )
  return result.rows[0] ?? null
}

/**
 * Transacción: Aceptar una postulación
 * - Cambia la postulación seleccionada a 'aceptada'
 * - Cambia el resto de postulaciones de la misma carga a 'rechazada'
 * - Cambia el estado de la carga a 'en_transito' (Asignada)
 */
export const acceptPostulacion = async (
  postulacionId: string,
  empresaId: string
): Promise<boolean> => {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')

    // 1. Obtener la postulación y verificar pertenencia de la carga a la empresa
    const checkRes = await client.query<{ carga_id: string; transportista_id: string }>(
      `SELECT p.carga_id, p.transportista_id 
       FROM postulaciones p
       JOIN cargas c ON p.carga_id = c.id
       WHERE p.id = $1 AND c.empresa_id = $2 AND c.estado = 'activa' AND p.estado = 'pendiente'`,
      [postulacionId, empresaId]
    )

    if (checkRes.rowCount === 0) {
      await client.query('ROLLBACK')
      return false
    }

    const { carga_id, transportista_id } = checkRes.rows[0]!

    // 2. Marcar la postulación como aceptada
    await client.query(
      `UPDATE postulaciones SET estado = 'aceptada' WHERE id = $1`,
      [postulacionId]
    )

    // 3. Marcar las otras postulaciones de esta carga como rechazadas
    await client.query(
      `UPDATE postulaciones SET estado = 'rechazada' WHERE carga_id = $1 AND id <> $2`,
      [carga_id, postulacionId]
    )

    // 4. Cambiar estado de la carga a 'en_transito' (Asignada)
    await client.query(
      `UPDATE cargas SET estado = 'en_transito' WHERE id = $1`,
      [carga_id]
    )

    // 5. Crear el viaje correspondiente en estado 'asignada'
    const viajeRes = await client.query<{ id: string }>(
      `INSERT INTO viajes (carga_id, transportista_id, empresa_id, estado)
       VALUES ($1, $2, $3, 'asignada')
       ON CONFLICT (carga_id) DO UPDATE SET
         transportista_id = EXCLUDED.transportista_id,
         estado = 'asignada',
         updated_at = NOW()
       RETURNING id`,
      [carga_id, transportista_id, empresaId]
    )
    const viajeId = viajeRes.rows[0]!.id

    // 6. Crear (o reutilizar) la conversación de chat entre empresa y transportista
    await client.query(
      `INSERT INTO conversaciones (carga_id, viaje_id, empresa_id, transportista_id)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (carga_id) DO UPDATE SET
         viaje_id = EXCLUDED.viaje_id,
         updated_at = NOW()`,
      [carga_id, viajeId, empresaId, transportista_id]
    )

    await client.query('COMMIT')
    return true

  } catch (e) {
    await client.query('ROLLBACK')
    throw e
  } finally {
    client.release()
  }
}
